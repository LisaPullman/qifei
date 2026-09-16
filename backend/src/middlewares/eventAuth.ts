import { NextFunction, Request, Response } from 'express';

import { HttpError } from '../utils/errors';
import {
  assertTeamNotLocked,
  recordTeamAccessIp,
  appendIpHistory,
  getTeamByCode,
} from '../services/eventRegistration/teamService';

const getClientIp = (req: Request): string => {
  // 仅在 app.set('trust proxy') 启用后才信 X-Forwarded-For；
  // 未启用时 Express 会把 `req.ip` 解析为连接 IP，伪造头被忽略。
  // 如果以后需要跨服务转发，记得在部署面（Nginx/CDN）保留 X-Forwarded-For，
  // 并在 backend 设置 trust proxy（参见 app.ts）。
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length) return forwarded.split(',')[0].trim();
  if (Array.isArray(forwarded) && forwarded.length) return forwarded[0].trim();
  return req.ip || req.socket.remoteAddress || 'unknown';
};

/**
 * 6 位参赛单位 ID 鉴权中间件（spec 6.2）。
 * - 校验 code 格式与存在性（不区分「不存在/已关闭」，统一 404 防探测）
 * - Redis 滑动窗口：1 分钟内 ≥5 个不同 IP 访问同一 code → 锁定 30 分钟（423）
 * - 赛事 CLOSED：只读（GET 放行，写操作 409）；ARCHIVED：完全拒绝
 * - 记录访问 IP 到 ipHistory（仅在状态允许时；ARCHIVED/DRAFT 不记）
 */
export const eventTeamAuth = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const code = String(req.params.code ?? '');
    if (!/^\d{6}$/.test(code)) {
      throw new HttpError('参赛单位 ID 不存在或赛事已关闭', 404);
    }

    await assertTeamNotLocked(code);

    const team = await getTeamByCode(code);
    if (!team) {
      throw new HttpError('参赛单位 ID 不存在或赛事已关闭', 404);
    }

    // 状态检查在 IP 记录之前，ARCHIVED/DRAFT 不进 Redis 也不进 ipHistory
    if (team.event.status === 'ARCHIVED' || team.event.status === 'DRAFT') {
      throw new HttpError('赛事已归档，无法访问', 404);
    }
    if (team.event.status === 'CLOSED' && req.method !== 'GET') {
      throw new HttpError('报名已截止，信息仅供查看', 409);
    }

    const ip = getClientIp(req);
    await recordTeamAccessIp(code, ip);
    // 写 ipHistory 为后台操作。appendIpHistory 内部已去重（同一 IP 5 分钟内只更新时间戳）。
    appendIpHistory(team.id, ip).catch((err) => {
      // eslint-disable-next-line no-console
      console.error('[event] appendIpHistory failed', { teamId: team.id, error: err?.message });
    });

    req.eventTeam = team;
    req.eventActorLabel = `${team.leaderPhone.slice(0, 3)}****${team.leaderPhone.slice(-4)}@${ip}`;
    next();
  } catch (error) {
    next(error);
  }
};

/** 乐观锁校验（spec 6.3）：lastSeenVersion 不一致返回 409 */
export const assertEventTeamVersion = (req: Request, _res: Response, next: NextFunction) => {
  const team = req.eventTeam!;
  const header = req.headers['if-match'];
  const lastSeenVersion = Number(
    header ?? (req.body as Record<string, unknown>)?.lastSeenVersion ?? NaN
  );
  if (!Number.isInteger(lastSeenVersion) || lastSeenVersion !== team.version) {
    throw new HttpError('数据已被其他会话修改，请刷新后重试', 409, { currentVersion: team.version });
  }
  next();
};
