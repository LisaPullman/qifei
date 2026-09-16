import { EventSubject, Prisma } from '@prisma/client';

import prisma from '../../config/prisma';
import { HttpError } from '../../utils/errors';
import { writeAudit, diffFields } from './auditService';
import {
  encryptIdNumber,
  idNumberHash,
  idNumberLast4,
  isValidChineseIdNumber,
  tryDecryptIdNumber,
} from './encryption';
import {
  MAX_MEMBERS_PER_TEAM,
  validateSubjectSelection,
} from './validators';

export interface MemberSubjectRef {
  subjectId?: number;
  subjectCode?: string;
}

/**
 * 交互式事务选项：默认 5s 超时在连接建立较慢的环境（本地 Docker 端口转发、
 * VPS 跨可用区）下会误杀首条查询；放宽到 30s，maxWait 10s 等待池中连接。
 */
const TX_OPTIONS = { timeout: 30_000, maxWait: 10_000 } as const;

export interface UpsertMemberInput {
  name: string;
  studentNo?: string | null;
  idNumber?: string | null;
  phone?: string | null;
  ageGroupId: number;
  instructorId?: number | null;
  subjects: MemberSubjectRef[];
}

const loadSubjects = async (eventId: number, refs: MemberSubjectRef[]): Promise<EventSubject[]> => {
  if (!refs.length) return [];
  const ids = refs.map((r) => r.subjectId).filter((v): v is number => !!v);
  const codes = refs.map((r) => r.subjectCode).filter((v): v is string => !!v);
  const subjects = await prisma.eventSubject.findMany({
    where: { eventId, OR: [...(ids.length ? [{ id: { in: ids } }] : []), ...(codes.length ? [{ code: { in: codes } }] : [])] },
  });
  // 去重（同一科目可能同时按 id/code 命中）
  const unique = new Map(subjects.map((s) => [s.id, s]));
  return [...unique.values()];
};

/**
 * 单位内身份证去重：
 * 1. HMAC-SHA256(id_number) 生成的 deterministic 指纹上唯一索引——O(1) 查重，且能拦住并发竞态；
 * 2. 作为 belt-and-suspenders，创建/更新学员的写入路径会 `SELECT ... FOR UPDATE` 锁定 team 行，
 *    避免两个并发请求同时 pass 查重后同时插入。
 *
 * 以下函数同时用于“单条创建/更新”路径；批量导入路径依靠 leader 预读 hash 集合 + 事务内竞争封锁。
 */
export const assertIdNumberUniqueInTeam = async (
  teamId: number,
  idNumberPlain: string,
  excludeMemberId?: number
): Promise<void> => {
  const hash = idNumberHash(idNumberPlain);
  const existing = await prisma.eventTeamMember.findFirst({
    where: {
      teamId,
      idNumberHash: hash,
      ...(excludeMemberId ? { id: { not: excludeMemberId } } : {}),
    },
    select: { id: true },
  });
  if (existing) {
    throw new HttpError('该身份证号已在本参赛单位报名', 409);
  }
};

const assertInstructorBelongsToTeam = async (instructorId: number, teamId: number) => {
  const instructor = await prisma.eventInstructor.findFirst({ where: { id: instructorId, teamId } });
  if (!instructor) throw new HttpError('教官不存在或不属于本参赛单位', 400);
};

export const createMember = async (
  teamId: number,
  eventId: number,
  input: UpsertMemberInput,
  actorLabel: string
) => {
  const memberCount = await prisma.eventTeamMember.count({ where: { teamId } });
  if (memberCount >= MAX_MEMBERS_PER_TEAM) {
    throw new HttpError(`单个参赛单位最多 ${MAX_MEMBERS_PER_TEAM} 名学员`, 400);
  }

  const ageGroup = await prisma.eventAgeGroup.findFirst({ where: { id: input.ageGroupId, eventId } });
  if (!ageGroup) throw new HttpError('组别不存在或不属于当前赛事', 400);

  const idNumber = input.idNumber?.trim() || null;
  if (idNumber && !isValidChineseIdNumber(idNumber)) {
    throw new HttpError('身份证号格式不正确', 400);
  }

  const subjects = await loadSubjects(eventId, input.subjects);
  const selectionError = validateSubjectSelection(subjects, ageGroup.segment);
  if (selectionError) throw new HttpError(selectionError.message, 400);

  if (input.instructorId) {
    await assertInstructorBelongsToTeam(input.instructorId, teamId);
  }

  if (idNumber) {
    await assertIdNumberUniqueInTeam(teamId, idNumber);
  }

  // 学员上限检查必须在事务里用同一个 team 行锁：避免两个请求同时 pass 后都 insert 超限。
  // 这里先查一次预判可以快速失败，但事务里仍然重检（授权后实际数）。
  const preCheckCount = await prisma.eventTeamMember.count({ where: { teamId } });
  if (preCheckCount >= MAX_MEMBERS_PER_TEAM) {
    throw new HttpError(`单个参赛单位最多 ${MAX_MEMBERS_PER_TEAM} 名学员`, 400);
  }

  const lastMember = await prisma.eventTeamMember.findFirst({
    where: { teamId },
    orderBy: { sortOrder: 'desc' },
    select: { sortOrder: true },
  });

  const member = await prisma.$transaction(async (tx) => {
    // 行锁：拦截同 team 并发的成员插入，避免两个请求都 pass 查重后都 insert
    await tx.$queryRaw`SELECT id FROM event_teams WHERE id = ${teamId} FOR UPDATE`;
    // 二次校验上限：事务里重新 count（锁住了 team 行，同 team 并发会被此处阻塞住）
    const currentCount = await tx.eventTeamMember.count({ where: { teamId } });
    if (currentCount >= MAX_MEMBERS_PER_TEAM) {
      throw new HttpError(`单个参赛单位最多 ${MAX_MEMBERS_PER_TEAM} 名学员`, 400);
    }
    if (idNumber) {
      const dup = await tx.eventTeamMember.findFirst({
        where: { teamId, idNumberHash: idNumberHash(idNumber) },
        select: { id: true },
      });
      if (dup) throw new HttpError('该身份证号已在本参赛单位报名', 409);
    }
    const created = await tx.eventTeamMember.create({
      data: {
        teamId,
        name: input.name.trim(),
        studentNo: input.studentNo?.trim() || null,
        idNumberEncrypted: idNumber ? encryptIdNumber(idNumber) : null,
        idNumberLast4: idNumber ? idNumberLast4(idNumber) : null,
        idNumberHash: idNumber ? idNumberHash(idNumber) : null,
        phone: input.phone?.trim() || null,
        ageGroupId: input.ageGroupId,
        instructorId: input.instructorId ?? null,
        sortOrder: (lastMember?.sortOrder ?? 0) + 1,
        subjects: {
          create: subjects.map((subject) => ({ subjectId: subject.id })),
        },
      },
      include: { ageGroup: true, subjects: { include: { subject: true } } },
    });
    await tx.eventTeam.update({ where: { id: teamId }, data: { version: { increment: 1 } } });
    // 审计与主数据同事务：tx 回滚时审计也回滚，不会出现“有成员但没记录”或反之。
    await writeAudit(
      teamId,
      'MEMBER_CREATED',
      { actorType: 'TEAM_LEADER', actorLabel },
      {
        memberId: created.id,
        name: created.name,
        ageGroupId: created.ageGroupId,
        subjectIds: subjects.map((s) => s.id),
      },
      tx
    );
    return created;
  }, TX_OPTIONS);

  return member;
};

export const updateMember = async (
  teamId: number,
  eventId: number,
  memberId: number,
  input: Partial<UpsertMemberInput>,
  actorLabel: string
) => {
  const existing = await prisma.eventTeamMember.findFirst({
    where: { id: memberId, teamId },
    include: { ageGroup: true, subjects: { include: { subject: true } } },
  });
  if (!existing) throw new HttpError('学员不存在', 404);

  let ageGroup = existing.ageGroup;
  if (input.ageGroupId !== undefined) {
    // 即使不变也校验：防止 age_group 被迁到另一赛事后，未变 idNumber 也会路走老 ageGroup。
    const found = await prisma.eventAgeGroup.findFirst({ where: { id: input.ageGroupId, eventId } });
    if (!found) throw new HttpError('组别不存在或不属于当前赛事', 400);
    ageGroup = found;
  }

  const idNumber =
    input.idNumber !== undefined ? input.idNumber?.trim() || null : undefined;

  if (idNumber) {
    if (!isValidChineseIdNumber(idNumber)) throw new HttpError('身份证号格式不正确', 400);
    await assertIdNumberUniqueInTeam(teamId, idNumber, memberId);
  }

  let subjects: EventSubject[] | null = null;
  if (input.subjects !== undefined) {
    subjects = await loadSubjects(eventId, input.subjects);
    const selectionError = validateSubjectSelection(subjects, ageGroup.segment);
    if (selectionError) throw new HttpError(selectionError.message, 400);
  }

  if (input.instructorId !== undefined && input.instructorId !== null) {
    await assertInstructorBelongsToTeam(input.instructorId, teamId);
  }

  const updated = await prisma.$transaction(async (tx) => {
    // 行锁：与创建同一逻辑，防并发更新走头
    await tx.$queryRaw`SELECT id FROM event_teams WHERE id = ${teamId} FOR UPDATE`;
    if (idNumber) {
      const dup = await tx.eventTeamMember.findFirst({
        where: { teamId, idNumberHash: idNumberHash(idNumber), id: { not: memberId } },
        select: { id: true },
      });
      if (dup) throw new HttpError('该身份证号已在本参赛单位报名', 409);
    }
    const before = { name: existing.name, studentNo: existing.studentNo, phone: existing.phone, ageGroupId: existing.ageGroupId, instructorId: existing.instructorId };
    const row = await tx.eventTeamMember.update({
      where: { id: memberId },
      data: {
        ...(input.name !== undefined ? { name: input.name.trim() } : {}),
        ...(input.studentNo !== undefined ? { studentNo: input.studentNo?.trim() || null } : {}),
        ...(idNumber !== undefined
          ? {
              idNumberEncrypted: idNumber ? encryptIdNumber(idNumber) : null,
              idNumberLast4: idNumber ? idNumberLast4(idNumber) : null,
              idNumberHash: idNumber ? idNumberHash(idNumber) : null,
            }
          : {}),
        ...(input.phone !== undefined ? { phone: input.phone?.trim() || null } : {}),
        ...(input.ageGroupId !== undefined ? { ageGroupId: input.ageGroupId } : {}),
        ...(input.instructorId !== undefined ? { instructorId: input.instructorId ?? null } : {}),
        ...(subjects
          ? {
              subjects: {
                deleteMany: {},
                create: subjects.map((subject) => ({ subjectId: subject.id })),
              },
            }
          : {}),
      },
      include: { ageGroup: true, subjects: { include: { subject: true } } },
    });
    await tx.eventTeam.update({ where: { id: teamId }, data: { version: { increment: 1 } } });

    const after = { name: row.name, studentNo: row.studentNo, phone: row.phone, ageGroupId: row.ageGroupId, instructorId: row.instructorId };
    const diff = diffFields(before, after, ['name', 'studentNo', 'phone', 'ageGroupId', 'instructorId']);
    if (idNumber !== undefined) diff.idNumber = { from: existing.idNumberEncrypted ? '***' : null, to: idNumber ? '***' : null };
    if (subjects) {
      diff.subjects = {
        from: existing.subjects.map((s) => s.subject.name),
        to: subjects.map((s) => s.name),
      };
    }
    await writeAudit(
      teamId,
      'MEMBER_UPDATED',
      { actorType: 'TEAM_LEADER', actorLabel },
      { memberId, diff },
      tx
    );
    return row;
  }, TX_OPTIONS);
  return updated;
};

export const deleteMember = async (teamId: number, memberId: number, actorLabel: string) => {
  const existing = await prisma.eventTeamMember.findFirst({
    where: { id: memberId, teamId },
  });
  if (!existing) throw new HttpError('学员不存在', 404);

  await prisma.$transaction(async (tx) => {
    // 行锁：与创建/更新同一逻辑
    await tx.$queryRaw`SELECT id FROM event_teams WHERE id = ${teamId} FOR UPDATE`;
    await tx.eventTeamMember.delete({ where: { id: memberId } });
    await tx.eventTeam.update({ where: { id: teamId }, data: { version: { increment: 1 } } });
    await writeAudit(
      teamId,
      'MEMBER_DELETED',
      { actorType: 'TEAM_LEADER', actorLabel },
      {
        memberId,
        name: existing.name,
      },
      tx
    );
  });
};

// ---------------------------------------------------------------------------
// Excel 批量导入（spec 9.2）
// ---------------------------------------------------------------------------

export interface BatchImportRow {
  name?: string;
  studentNo?: string;
  idNumber?: string;
  phone?: string;
  ageGroup?: string;
  subject1?: string;
  subject2?: string;
  subject3?: string;
  instructorName?: string;
  instructorNo?: string;
}

export interface BatchImportResult {
  successCount: number;
  failedCount: number;
  errors: Array<{ row: number; message: string }>;
}

export const batchImportMembers = async (
  teamId: number,
  eventId: number,
  rows: BatchImportRow[],
  actorLabel: string
): Promise<BatchImportResult> => {
  if (!rows.length) throw new HttpError('导入文件中没有学员数据', 400);
  if (rows.length > 200) throw new HttpError('单次最多导入 200 名学员', 400);

  const [ageGroups, subjects, existingCount] = await Promise.all([
    prisma.eventAgeGroup.findMany({ where: { eventId } }),
    prisma.eventSubject.findMany({ where: { eventId } }),
    prisma.eventTeamMember.count({ where: { teamId } }),
  ]);
  if (existingCount + rows.length > MAX_MEMBERS_PER_TEAM) {
    throw new HttpError(`导入后学员总数将超过上限 ${MAX_MEMBERS_PER_TEAM} 名`, 400);
  }

  const ageGroupByName = new Map(ageGroups.map((g) => [g.name, g]));
  const subjectByName = new Map(subjects.map((s) => [s.name, s]));
  const errors: Array<{ row: number; message: string }> = [];
  let successCount = 0;

  // 预加载现有学员身份证 hash 集合（单位内去重，含本次导入内部去重）
  const existingMembers = await prisma.eventTeamMember.findMany({
    where: { teamId, idNumberHash: { not: null } },
    select: { idNumberHash: true },
  });
  const seenIdNumbers = new Set(existingMembers.map((m) => m.idNumberHash!));

  // 教官复用：同单位按编号/姓名联想（spec 9.2）
  const teamInstructors = await prisma.eventInstructor.findMany({ where: { teamId } });
  const instructorByNo = new Map(teamInstructors.map((i) => [i.instructorNo ?? '', i]));
  const instructorByName = new Map(teamInstructors.map((i) => [i.name, i]));

  let sortOrder = (await prisma.eventTeamMember.findFirst({
    where: { teamId },
    orderBy: { sortOrder: 'desc' },
    select: { sortOrder: true },
  }))?.sortOrder ?? 0;

  for (let index = 0; index < rows.length; index++) {
    const row = rows[index];
    const rowNumber = index + 2; // Excel 第 1 行是表头
    try {
      const name = String(row.name ?? '').trim();
      if (!name) throw new Error('学员姓名必填');

      const ageGroup = ageGroupByName.get(String(row.ageGroup ?? '').trim());
      if (!ageGroup) throw new Error(`组别「${row.ageGroup ?? ''}」不存在，请使用模板下拉选项`);

      const idNumber = String(row.idNumber ?? '').trim();
      if (!idNumber) throw new Error('身份证号必填');
      if (!isValidChineseIdNumber(idNumber)) throw new Error('身份证号格式不正确');
      const idHash = idNumberHash(idNumber);
      if (seenIdNumbers.has(idHash)) throw new Error('身份证号已在本参赛单位报名');
      seenIdNumbers.add(idHash);

      const subjectNames = [row.subject1, row.subject2, row.subject3]
        .map((s) => String(s ?? '').trim())
        .filter(Boolean);
      if (!subjectNames.length) throw new Error('至少填写 1 个科目');
      const uniqueSubjectNames = [...new Set(subjectNames)];
      const memberSubjects = uniqueSubjectNames.map((subjectName) => {
        const subject = subjectByName.get(subjectName);
        if (!subject) throw new Error(`科目「${subjectName}」不存在，请使用模板下拉选项`);
        return subject;
      });
      const selectionError = validateSubjectSelection(memberSubjects, ageGroup.segment);
      if (selectionError) throw new Error(selectionError.message);

      const instructorName = String(row.instructorName ?? '').trim();
      if (!instructorName) throw new Error('教官姓名必填');
      const instructorNo = String(row.instructorNo ?? '').trim() || null;

      // 每行一个事务：成员 + 可能的教官创建 + 审计都在同一个 tx 里，失败不会留垃圾。
      // 同时 SELECT ... FOR UPDATE 锁 team 行，与并发创建路径一致。
      await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM event_teams WHERE id = ${teamId} FOR UPDATE`;

        let instructor =
          (instructorNo ? instructorByNo.get(instructorNo) : undefined) ??
          instructorByName.get(instructorName);
        if (!instructor) {
          instructor = await tx.eventInstructor.create({
            data: { teamId, name: instructorName, instructorNo },
          });
          instructorByNo.set(instructor.instructorNo ?? '', instructor);
          instructorByName.set(instructor.name, instructor);
          await writeAudit(
            teamId,
            'INSTRUCTOR_CREATED',
            { actorType: 'TEAM_LEADER', actorLabel },
            {
              instructorId: instructor.id,
              name: instructorName,
              source: 'BATCH_IMPORT',
            },
            tx
          );
        }

        sortOrder += 1;
        await tx.eventTeamMember.create({
          data: {
            teamId,
            name,
            studentNo: String(row.studentNo ?? '').trim() || null,
            idNumberEncrypted: encryptIdNumber(idNumber),
            idNumberHash: idHash,
            idNumberLast4: idNumberLast4(idNumber),
            phone: String(row.phone ?? '').trim() || null,
            ageGroupId: ageGroup.id,
            instructorId: instructor.id,
            sortOrder,
            subjects: { create: memberSubjects.map((s) => ({ subjectId: s.id })) },
          },
        });
        await writeAudit(
          teamId,
          'MEMBER_CREATED',
          { actorType: 'TEAM_LEADER', actorLabel },
          {
            name,
            source: 'BATCH_IMPORT',
            ageGroupId: ageGroup.id,
            subjectIds: memberSubjects.map((s) => s.id),
          },
          tx
        );
        await tx.eventTeam.update({ where: { id: teamId }, data: { version: { increment: 1 } } });
      });

      successCount += 1;
    } catch (error) {
      errors.push({ row: rowNumber, message: (error as Error).message });
    }
  }

  return { successCount, failedCount: errors.length, errors };
};

/** 后台检索辅助：根据组别/科目过滤学员 */
export const memberListWhere = (filter: {
  ageGroupId?: number;
  subjectId?: number;
}): Prisma.EventTeamMemberWhereInput => ({
  ...(filter.ageGroupId ? { ageGroupId: filter.ageGroupId } : {}),
  ...(filter.subjectId ? { subjects: { some: { subjectId: filter.subjectId } } } : {}),
});
