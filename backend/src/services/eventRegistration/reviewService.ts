import prisma from '../../config/prisma';
import { HttpError } from '../../utils/errors';
import logger from '../../utils/logger';
import { writeAudit } from './auditService';
import { decryptIdNumber } from './encryption';
import { reallocateTeamCode } from './idGenerator';

export interface AdminActor {
  id: number;
  name: string;
}

/** SUBMITTED → APPROVED */
export const approveTeam = async (teamId: number, admin: AdminActor) => {
  return prisma.$transaction(async (tx) => {
    // 行锁 + 状态重检：两个管理员并发取批准时，第二个会看到状态已变，跳出。
    await tx.$queryRaw`SELECT id FROM event_teams WHERE id = ${teamId} FOR UPDATE`;
    const team = await tx.eventTeam.findUnique({ where: { id: teamId } });
    if (!team) throw new HttpError('参赛单位不存在', 404);
    if (team.status !== 'SUBMITTED') {
      throw new HttpError('仅「待审核」状态的报名可以审核通过', 409);
    }
    const updated = await tx.eventTeam.update({
      where: { id: teamId },
      data: {
        status: 'APPROVED',
        reviewedAt: new Date(),
        reviewedBy: admin.id,
        version: { increment: 1 },
      },
    });
    await writeAudit(
      teamId,
      'STATUS_CHANGED',
      { actorType: 'ADMIN', actorLabel: admin.name },
      {
        fromStatus: team.status,
        toStatus: 'APPROVED',
        reviewer: admin.name,
      },
      tx
    );
    return updated;
  });
};

/** SUBMITTED → REJECTED（必填备注，领队可见） */
export const rejectTeam = async (teamId: number, note: string, admin: AdminActor) => {
  const trimmed = note.trim();
  if (!trimmed) throw new HttpError('驳回备注不能为空', 400);
  if (trimmed.length > 500) throw new HttpError('驳回备注不能超过 500 字', 400);

  return prisma.$transaction(async (tx) => {
    // 行锁 + 状态重检，与 approveTeam 一致：防并发双驳回产生两个备注覆盖不完整。
    await tx.$queryRaw`SELECT id FROM event_teams WHERE id = ${teamId} FOR UPDATE`;
    const team = await tx.eventTeam.findUnique({ where: { id: teamId } });
    if (!team) throw new HttpError('参赛单位不存在', 404);
    if (team.status !== 'SUBMITTED') {
      throw new HttpError('仅「待审核」状态的报名可以驳回', 409);
    }
    const updated = await tx.eventTeam.update({
      where: { id: teamId },
      data: {
        status: 'REJECTED',
        rejectionNote: trimmed,
        reviewedAt: new Date(),
        reviewedBy: admin.id,
        version: { increment: 1 },
      },
    });
    await writeAudit(
      teamId,
      'STATUS_CHANGED',
      { actorType: 'ADMIN', actorLabel: admin.name },
      {
        fromStatus: team.status,
        toStatus: 'REJECTED',
        note: trimmed,
        reviewer: admin.name,
      },
      tx
    );
    return updated;
  });
};

/** 管理员重置 ID：旧 ID 失效，审计留痕 */
export const adminResetTeamCode = async (
  teamId: number,
  preferredCode: string | undefined,
  admin: AdminActor
) => {
  return prisma.$transaction(async (tx) => {
    // 行锁：避免 reset 与业务写入并发产生老 ID 被某个请求误用。
    await tx.$queryRaw`SELECT id FROM event_teams WHERE id = ${teamId} FOR UPDATE`;
    const team = await tx.eventTeam.findUnique({ where: { id: teamId } });
    if (!team) throw new HttpError('参赛单位不存在', 404);

    const newCode = await reallocateTeamCode(preferredCode);
    const updated = await tx.eventTeam.update({
      where: { id: teamId },
      data: { teamCode: newCode, version: { increment: 1 } },
    });
    await writeAudit(
      teamId,
      'TEAM_ID_RESET',
      { actorType: 'ADMIN', actorLabel: admin.name },
      {
        fromCode: team.teamCode,
        toCode: newCode,
        by: 'ADMIN',
      },
      tx
    );
    return { teamCode: updated.teamCode };
  });
};

/**
 * 后台详情视图：完整身份证号（管理员可见，spec 18.3）。
 *
 * PII 字段处理：
 * - idNumber: 解密后的完整身份证（管理员可看）
 * - idNumberHash / idNumberLast4: 不发送给前端——admin 已有完整号且 hash 算半个 PII 指纹
 * - idNumberEncrypted: 原始密文不发送
 *
 * 容错：单条密文损坏（例如历史 key 未迁移）不拖垮整个详情；在响应里以 _corruptIdNumber=true 标记，
 * 管理员可针对性修复。
 */
export const toTeamAdminView = (team: any) => ({
  ...team,
  members: (team.members ?? []).map((member: any) => {
    let idNumber: string | null = null;
    let corruptIdNumber = false;
    if (member.idNumberEncrypted) {
      try {
        idNumber = decryptIdNumber(member.idNumberEncrypted);
      } catch (error) {
        corruptIdNumber = true;
        logger.error('赛事报名后台解密学员身份证失败', {
          teamId: team.id,
          memberId: member.id,
          error: (error as Error).message,
        });
      }
    }
    const { idNumberEncrypted: _enc, idNumberHash: _hash, idNumberLast4: _last4, ...rest } = member;
    return {
      ...rest,
      idNumber,
      corruptIdNumber,
      subjects: (member.subjects ?? []).map((ms: any) => ({
        id: ms.subject.id,
        code: ms.subject.code,
        name: ms.subject.name,
        category: ms.subject.category,
      })),
    };
  }),
  instructors: (team.instructors ?? []).map((instructor: any) => {
    let idNumber: string | null = null;
    let corruptIdNumber = false;
    if (instructor.idNumberEncrypted) {
      try {
        idNumber = decryptIdNumber(instructor.idNumberEncrypted);
      } catch (error) {
        corruptIdNumber = true;
        logger.error('赛事报名后台解密教官身份证失败', {
          teamId: team.id,
          instructorId: instructor.id,
          error: (error as Error).message,
        });
      }
    }
    const { idNumberEncrypted: _enc, idNumberHash: _hash, idNumberLast4: _last4, ...rest } = instructor;
    return {
      ...rest,
      idNumber,
      corruptIdNumber,
    };
  }),
  attachments: (team.attachments ?? []).map((att: any) => ({
    ...att,
    url: `/uploads/${att.storageKey.replace(/^uploads\//, '')}`,
  })),
});
