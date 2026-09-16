import { EventAuditAction, Prisma } from '@prisma/client';

import prisma from '../../config/prisma';
import logger from '../../utils/logger';

export type AuditActorType = 'TEAM_LEADER' | 'ADMIN' | 'SYSTEM';

export interface AuditContext {
  actorType: AuditActorType;
  actorLabel: string;
}

/**
 * 审计失败计数器。生产环境应配合告警（Prometheus / 企业微信 webhook）。
 * 表面上是低优先级，但丢失审计记录意味着不可追溯的换身份证 / 调状态发生。
 */
let auditFailureCount = 0;
let lastAuditFailureAt: Date | null = null;
const AUDIT_FAILURE_ALERT_THRESHOLD = 5;

export const getAuditFailureStats = () => ({
  count: auditFailureCount,
  lastAt: lastAuditFailureAt,
});

/**
 * 事务客户端类型。可由 prisma.$transaction(cb) 的 tx 参数传入，让审计记录随主数据原子提交/回滚。
 * 不传则退化为用全局 prisma 写——调用者需明确接受“审计与数据非原子”的后果。
 */
type PrismaTx = Prisma.TransactionClient | typeof prisma;

/**
 * 操作审计写入（spec 6.4）。
 * 任何写入操作都必须落 EventAuditLog；审计失败不阻断主流程（仅记录日志 + 计数）。
 *
 * 用法：
 *   await prisma.$transaction(async (tx) => {
 *     await tx.eventTeam.update(...)
 *     await writeAudit(teamId, 'TEAM_UPDATED', ctx, payload, tx);  // 同一事务，原子提交
 *   });
 */
export const writeAudit = async (
  teamId: number,
  action: EventAuditAction,
  context: AuditContext,
  payload: Record<string, unknown>,
  tx?: PrismaTx
): Promise<void> => {
  const client = tx ?? prisma;
  try {
    await client.eventAuditLog.create({
      data: {
        teamId,
        action,
        actorType: context.actorType,
        actorLabel: context.actorLabel,
        payload: payload as any,
      },
    });
  } catch (error) {
    auditFailureCount += 1;
    lastAuditFailureAt = new Date();
    logger.error('写入赛事报名审计日志失败', { teamId, action, error: (error as Error).message });
    if (auditFailureCount === AUDIT_FAILURE_ALERT_THRESHOLD) {
      logger.error('赛事报名审计失败达到阈值，必要人工介入', { count: auditFailureCount });
    }
  }
};

/** 计算两个对象指定字段的 diff：{ field: { from, to } } */
export const diffFields = (
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  fields: string[]
): Record<string, { from: unknown; to: unknown }> => {
  const diff: Record<string, { from: unknown; to: unknown }> = {};
  for (const field of fields) {
    // 身份证等敏感字段只记录「是否变更」，不落明文/密文
    if (field.toLowerCase().includes('idnumber')) {
      if (before[field] !== after[field]) {
        diff[field] = { from: '***', to: '***' };
      }
      continue;
    }
    if (before[field] !== after[field]) {
      diff[field] = { from: before[field] ?? null, to: after[field] ?? null };
    }
  }
  return diff;
};
