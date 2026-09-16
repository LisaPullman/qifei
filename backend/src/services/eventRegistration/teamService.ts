import { EventTeamStatus, Prisma } from '@prisma/client';

import prisma from '../../config/prisma';
import redis, { getCache, setCache } from '../../config/redis';
import { HttpError } from '../../utils/errors';
import { writeAudit } from './auditService';
import { decryptIdNumber, maskIdNumber } from './encryption';
import { allocateTeamCode } from './idGenerator';
import { isValidMainlandPhone } from './validators';

const EVENT_META_CACHE_KEY = 'event:meta:open';
const EVENT_DICT_CACHE_KEY = 'event:dict:open';
const LOCK_KEY_PREFIX = 'event:lock:';
const IP_WINDOW_KEY_PREFIX = 'event:ips:';

/** 每分钟同一 code 允许的不同 IP 数，超过则锁定（spec 6.2） */
const MAX_DISTINCT_IPS_PER_MINUTE = 5;
const LOCK_TTL_SECONDS = 30 * 60;

/**
 * Redis 故障降级：如果 Redis 不可用，领队不应被拒之门外——lock 检测降级为“看作未锁定”，
 * 记录告警但不阻断主流程。下一个手动报警可以监控该指标。
 */
export const assertTeamNotLocked = async (teamCode: string): Promise<void> => {
  try {
    const locked = await redis.get(`${LOCK_KEY_PREFIX}${teamCode}`);
    if (locked) {
      throw new HttpError('该参赛单位 ID 已被临时锁定（访问异常），请 30 分钟后重试', 423);
    }
  } catch (error) {
    if (error instanceof HttpError) throw error;
    // Redis 故障 → 记录告警后放行（fail-open）
    // eslint-disable-next-line no-console
    console.error('[event] Redis lock check failed', { teamCode, error: (error as Error).message });
  }
};

// ---------------------------------------------------------------------------
// 赛事元信息 / 字典
// ---------------------------------------------------------------------------

export const getOpenEventMeta = async () => {
  const cached = await getCache(EVENT_META_CACHE_KEY);
  if (cached) {
    const parsed = JSON.parse(cached);
    // “空 OPEN 赛事”缓存用 null 包装：`{ event: null }` 区分 “未查到” vs “查到但无事件”。
    if (parsed && typeof parsed === 'object' && 'event' in parsed) {
      if (parsed.event === null) return null;
      if (parsed.event?.endDate && new Date(parsed.event.endDate).getTime() < Date.now()) {
        return null;
      }
      return parsed.event;
    }
    // 兼容旧格式
    if (parsed?.endDate && new Date(parsed.endDate).getTime() < Date.now()) {
      return null;
    }
    return parsed;
  }

  const event = await prisma.eventCompetition.findFirst({
    where: { status: 'OPEN', endDate: { gt: new Date() } },
    orderBy: { endDate: 'asc' },
    select: {
      id: true,
      title: true,
      year: true,
      startDate: true,
      endDate: true,
      eventDate: true,
      location: true,
      status: true,
    },
  });
  await setCache(EVENT_META_CACHE_KEY, JSON.stringify({ event }), 60);
  return event;
};

export const getEventDictionaries = async () => {
  const cached = await getCache(EVENT_DICT_CACHE_KEY);
  if (cached) {
    const parsed = JSON.parse(cached);
    // “空 OPEN 赛事”缓存用 null 包装：`{ event: null }` 区分 “未查到” vs “查到但无事件”。
    if (parsed && typeof parsed === 'object' && 'event' in parsed) {
      // 对于 null 事件缓存，直接返回 null（不需重新查库）
      if (parsed.event === null) return null;
      if (parsed.event?.endDate && new Date(parsed.event.endDate).getTime() < Date.now()) {
        return null;
      }
      return parsed.event;
    }
    // 兼容旧格式（裸 event 对象）
    if (parsed?.endDate && new Date(parsed.endDate).getTime() < Date.now()) {
      return null;
    }
    return parsed;
  }

  const event = await prisma.eventCompetition.findFirst({
    where: { status: 'OPEN', endDate: { gt: new Date() } },
    orderBy: { endDate: 'asc' },
    select: {
      id: true,
      title: true,
      ageGroups: { orderBy: { sortOrder: 'asc' } },
      subjects: { orderBy: { sortOrder: 'asc' } },
    },
  });
  // 总是缓存（即使为 null）—— 避免冷启动期都击 DB；击后由 invalidateEventCaches 在状态变更时清掉。
  await setCache(EVENT_DICT_CACHE_KEY, JSON.stringify({ event }), 60);
  return event;
};

// ---------------------------------------------------------------------------
// Redis 滑动窗口锁（异常检测：1 分钟内 ≥5 个不同 IP 访问同一 code）
// ---------------------------------------------------------------------------

export const recordTeamAccessIp = async (teamCode: string, ip: string): Promise<void> => {
  const windowKey = `${IP_WINDOW_KEY_PREFIX}${teamCode}`;
  try {
    const pipeline = redis.pipeline();
    pipeline.sadd(windowKey, ip);
    pipeline.expire(windowKey, 60);
    pipeline.scard(windowKey);
    const results = await pipeline.exec();
    const distinctCount = (results?.[2]?.[1] as number) ?? 0;
    if (distinctCount >= MAX_DISTINCT_IPS_PER_MINUTE) {
      await redis.set(`${LOCK_KEY_PREFIX}${teamCode}`, '1', 'EX', LOCK_TTL_SECONDS);
    }
  } catch (error) {
    // Redis 异常记告警但不阻断主流程（fail-open）
    // eslint-disable-next-line no-console
    console.error('[event] Redis IP record failed', { teamCode, error: (error as Error).message });
  }
};

// ---------------------------------------------------------------------------
// 参赛单位 CRUD
// ---------------------------------------------------------------------------

export interface CreateTeamInput {
  eventId?: number;
  fullName: string;
  shortName?: string | null;
  leaderName: string;
  leaderPhone: string;
  leaderEmail?: string | null;
  ip?: string;
}

export const createTeam = async (input: CreateTeamInput, actorLabel: string) => {
  const fullName = input.fullName.trim();
  if (fullName.length < 4) {
    throw new HttpError('参赛单位完整全称至少 4 个字', 400);
  }
  if (!input.leaderName.trim()) throw new HttpError('领队姓名不能为空', 400);
  if (!isValidMainlandPhone(input.leaderPhone)) {
    throw new HttpError('领队手机号格式不正确（需为中国大陆手机号）', 400);
  }

  const event = input.eventId
    ? await prisma.eventCompetition.findFirst({
        where: { id: input.eventId, status: 'OPEN' },
      })
    : await prisma.eventCompetition.findFirst({
        where: { status: 'OPEN' },
        orderBy: { endDate: 'asc' },
      });
  if (!event) throw new HttpError('当前没有报名中的赛事', 404);
  if (event.endDate < new Date()) throw new HttpError('该赛事报名已截止', 400);

  const team = await allocateTeamCode({
    event: { connect: { id: event.id } },
    fullName,
    shortName: input.shortName?.trim() || null,
    leaderName: input.leaderName.trim(),
    leaderPhone: input.leaderPhone.trim(),
    leaderEmail: input.leaderEmail?.trim() || null,
    ipHistory: input.ip ? [{ ip: input.ip, at: new Date().toISOString() }] : [],
  });

  await writeAudit(team.id, 'TEAM_CREATED', { actorType: 'TEAM_LEADER', actorLabel }, {
    teamCode: team.teamCode,
    fullName,
    eventId: event.id,
  });

  return prisma.eventTeam.findUnique({ where: { id: team.id } });
};

/** 缓存事件元/字典失效 hook */
export const invalidateEventCaches = async (): Promise<void> => {
  try {
    await redis.del(EVENT_META_CACHE_KEY, EVENT_DICT_CACHE_KEY);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('[event] invalidate caches failed', { error: (error as Error).message });
  }
};

const TEAM_DETAIL_INCLUDE = {
  event: {
    select: { id: true, title: true, status: true, startDate: true, endDate: true },
  },
  members: {
    include: {
      ageGroup: { select: { id: true, name: true, segment: true } },
      instructor: { select: { id: true, name: true, instructorNo: true } },
      subjects: { include: { subject: true } },
    },
    orderBy: { sortOrder: 'asc' },
  },
  instructors: { orderBy: { id: 'asc' } },
  attachments: { orderBy: { createdAt: 'desc' } },
} satisfies Prisma.EventTeamInclude;

export const getTeamByCode = async (teamCode: string) => {
  const team = await prisma.eventTeam.findUnique({
    where: { teamCode },
    include: TEAM_DETAIL_INCLUDE,
  });
  return team;
};

/** eventTeamAuth 挂载到 req.eventTeam 的完整类型（含关联） */
export type EventTeamDetail = NonNullable<Awaited<ReturnType<typeof getTeamByCode>>>;

/** 前台视图：身份证脱敏（spec 18.3） */
export const toTeamPublicView = (team: NonNullable<Awaited<ReturnType<typeof getTeamByCode>>>) => ({
  id: team.id,
  eventId: team.eventId,
  event: team.event,
  teamCode: team.teamCode,
  version: team.version,
  fullName: team.fullName,
  shortName: team.shortName,
  leaderName: team.leaderName,
  leaderPhone: team.leaderPhone,
  leaderEmail: team.leaderEmail,
  status: team.status,
  rejectionNote: team.rejectionNote,
  submittedAt: team.submittedAt,
  reviewedAt: team.reviewedAt,
  createdAt: team.createdAt,
  updatedAt: team.updatedAt,
  members: team.members.map((member) => ({
    id: member.id,
    name: member.name,
    studentNo: member.studentNo,
    idNumberMasked: member.idNumberEncrypted
      ? maskIdNumber(decryptIdNumber(member.idNumberEncrypted))
      : null,
    idNumberLast4: member.idNumberLast4,
    phone: member.phone,
    ageGroup: member.ageGroup,
    instructor: member.instructor,
    subjects: member.subjects.map((ms) => ({
      id: ms.subject.id,
      code: ms.subject.code,
      name: ms.subject.name,
      category: ms.subject.category,
    })),
    sortOrder: member.sortOrder,
  })),
  instructors: team.instructors.map((instructor) => ({
    id: instructor.id,
    name: instructor.name,
    instructorNo: instructor.instructorNo,
    idNumberMasked: instructor.idNumberEncrypted
      ? maskIdNumber(decryptIdNumber(instructor.idNumberEncrypted))
      : null,
    phone: instructor.phone,
  })),
  attachments: team.attachments.map((att) => ({
    id: att.id,
    type: att.type,
    filename: att.filename,
    url: `/uploads/${att.storageKey.replace(/^uploads\//, '')}`,
    sizeBytes: att.sizeBytes,
    mimeType: att.mimeType,
    createdAt: att.createdAt,
  })),
});

export interface UpdateTeamInput {
  fullName?: string;
  shortName?: string | null;
  leaderName?: string;
  leaderPhone?: string;
  leaderEmail?: string | null;
}

export const updateTeam = async (
  teamId: number,
  input: UpdateTeamInput,
  actorLabel: string
) => {
  const current = await prisma.eventTeam.findUnique({ where: { id: teamId } });
  if (!current) throw new HttpError('参赛单位不存在', 404);
  if (current.status === 'SUBMITTED' || current.status === 'APPROVED') {
    throw new HttpError('当前状态下不可修改单位信息，请联系管理员', 409);
  }
  if (input.leaderPhone !== undefined && !isValidMainlandPhone(input.leaderPhone)) {
    throw new HttpError('领队手机号格式不正确', 400);
  }
  if (input.fullName !== undefined && input.fullName.trim().length < 4) {
    throw new HttpError('参赛单位完整全称至少 4 个字', 400);
  }

  const data: Prisma.EventTeamUpdateInput = {};
  if (input.fullName !== undefined) data.fullName = input.fullName.trim();
  if (input.shortName !== undefined) data.shortName = input.shortName?.trim() || null;
  if (input.leaderName !== undefined) data.leaderName = input.leaderName.trim();
  if (input.leaderPhone !== undefined) data.leaderPhone = input.leaderPhone.trim();
  if (input.leaderEmail !== undefined) data.leaderEmail = input.leaderEmail?.trim() || null;

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.eventTeam.update({
      where: { id: teamId },
      data: { ...data, version: { increment: 1 } },
    });
    await writeAudit(
      teamId,
      'TEAM_UPDATED',
      { actorType: 'TEAM_LEADER', actorLabel },
      {
        diff: {
          fullName: { from: current.fullName, to: row.fullName },
          shortName: { from: current.shortName, to: row.shortName },
          leaderName: { from: current.leaderName, to: row.leaderName },
          leaderPhone: { from: current.leaderPhone, to: row.leaderPhone },
          leaderEmail: { from: current.leaderEmail, to: row.leaderEmail },
        },
      },
      tx
    );
    return row;
  });

  return updated;
};

/** 领队自助重置 ID：需旧 ID + 领队手机号匹配（spec 5.1 reset-code） */
export const resetTeamCodeByLeader = async (
  oldCode: string,
  leaderPhone: string,
  newCodePreferred: string | undefined,
  actorLabel: string
) => {
  const team = await prisma.eventTeam.findUnique({ where: { teamCode: oldCode } });
  if (!team || team.leaderPhone !== leaderPhone.trim()) {
    // 统一提示，避免探测
    throw new HttpError('参赛单位 ID 不存在或领队手机号不匹配', 404);
  }
  const { reallocateTeamCode } = await import('./idGenerator');
  const newCode = await reallocateTeamCode(newCodePreferred);

  await prisma.$transaction(async (tx) => {
    await tx.eventTeam.update({
      where: { id: team.id },
      data: { teamCode: newCode, version: { increment: 1 } },
    });
    await writeAudit(
      team.id,
      'TEAM_ID_RESET',
      { actorType: 'TEAM_LEADER', actorLabel },
      { fromCode: oldCode, toCode: newCode, by: 'LEADER_PHONE' },
      tx
    );
  });

  return { teamCode: newCode };
};

/**
 * 追加访问 IP 历史（保留最近 20 条）。
 * 采用 read-modify-write 在事务中拼接 + 行锁，避免两个并发请求读取同一历史后相互覆盖。
 * 状态检查（CLOSED/ARCHIVED）应在调用本函数之前完成，否则 GET 请求也会写 ipHistory。
 */
export const appendIpHistory = async (teamId: number, ip: string) => {
  try {
    await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM event_teams WHERE id = ${teamId} FOR UPDATE`;
      const team = await tx.eventTeam.findUnique({
        where: { id: teamId },
        select: { ipHistory: true },
      });
      if (!team) return;
      const history = Array.isArray(team.ipHistory) ? (team.ipHistory as any[]) : [];
      const last = history[history.length - 1];
      const entry = { ip, at: new Date().toISOString() };
      // 同 IP 连续访问：只在距离上次记录 >= 5 分钟时插入新条；
      // 否则更新时间戳（避免热路径 UPDATE 风暴）。
      const lastAtMs = last?.at ? new Date(last.at).getTime() : 0;
      const nowMs = Date.now();
      const sameIpRecently = last?.ip === ip && nowMs - lastAtMs < 5 * 60 * 1000;
      const next = sameIpRecently
        ? [...history.slice(0, -1), entry]
        : [...history, entry].slice(-20);
      const isSameRef = next.length === history.length && next.every((v, i) => v === history[i]);
      if (isSameRef) return;
      await tx.eventTeam.update({
        where: { id: teamId },
        data: { ipHistory: next as any },
      });
    });
  } catch (error) {
    // ipHistory 仅为审计参考，失败不能影响主路径
    // eslint-disable-next-line no-console
    console.error('[event] appendIpHistory failed', { teamId, error: (error as Error).message });
  }
};

export const assertTeamEditable = (status: EventTeamStatus) => {
  if (status === 'SUBMITTED' || status === 'APPROVED') {
    throw new HttpError('报名已提交或已通过，学员信息已锁定', 409);
  }
};
