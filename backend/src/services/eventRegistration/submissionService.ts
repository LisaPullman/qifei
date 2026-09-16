import prisma from '../../config/prisma';
import { HttpError } from '../../utils/errors';
import { writeAudit } from './auditService';
import { tryDecryptIdNumber } from './encryption';
import { validateAgeGroupSubjectMatch, validateSubjectSelection } from './validators';

export interface SubmissionError {
  memberId?: number;
  field?: string;
  message: string;
}

/**
 * 提交校验（spec 8.3）：事务外校验，校验失败返回 422 + errors 数组。
 * 1. 至少 1 名学员
 * 2. 每名学员至少 1 个科目
 * 3. 科目数 ≤ 3，技术类 ≤ 2，文化类 ≤ 1，学段匹配
 * 4. 必填字段完整（领队姓名/手机/单位全称/学员身份证）
 * 5. 附件不做强制校验
 */
export const validateTeamForSubmission = async (teamId: number): Promise<SubmissionError[]> => {
  const team = await prisma.eventTeam.findUnique({
    where: { id: teamId },
    include: {
      members: {
        include: {
          ageGroup: true,
          subjects: { include: { subject: true } },
        },
        orderBy: { sortOrder: 'asc' },
      },
    },
  });
  if (!team) throw new HttpError('参赛单位不存在', 404);

  const errors: SubmissionError[] = [];

  if (!team.fullName?.trim() || team.fullName.trim().length < 4) {
    errors.push({ field: 'fullName', message: '参赛单位完整全称未填写' });
  }
  if (!team.leaderName?.trim()) errors.push({ field: 'leaderName', message: '领队姓名未填写' });
  if (!team.leaderPhone?.trim()) errors.push({ field: 'leaderPhone', message: '领队手机号未填写' });

  if (team.members.length === 0) {
    errors.push({ field: 'members', message: '至少添加 1 名学员' });
    return errors;
  }

  for (const member of team.members) {
    if (!member.name?.trim()) {
      errors.push({ memberId: member.id, field: 'name', message: '学员姓名未填写' });
    }
    if (!member.idNumberEncrypted) {
      errors.push({ memberId: member.id, field: 'idNumber', message: `学员「${member.name}」身份证号未填写` });
    } else if (!tryDecryptIdNumber(member.idNumberEncrypted)) {
      errors.push({ memberId: member.id, field: 'idNumber', message: `学员「${member.name}」身份证号密文已损坏，请联系管理员` });
    }

    const subjects = member.subjects.map((ms) => ms.subject);
    if (subjects.length === 0) {
      errors.push({ memberId: member.id, field: 'subjects', message: `学员「${member.name}」至少选择 1 个科目` });
      continue;
    }
    const selectionError = validateSubjectSelection(subjects, member.ageGroup.segment);
    if (selectionError) {
      errors.push({ memberId: member.id, field: 'subjects', message: `学员「${member.name}」：${selectionError.message}` });
    }
    const matchError = validateAgeGroupSubjectMatch(member.ageGroup, subjects);
    if (matchError) {
      errors.push({ memberId: member.id, field: 'subjects', message: `学员「${member.name}」：${matchError.message}` });
    }
  }

  return errors;
};

/** DRAFT/REJECTED → SUBMITTED */
export const submitTeam = async (teamId: number, actorLabel: string) => {
  const errors = await validateTeamForSubmission(teamId);
  if (errors.length > 0) {
    throw new HttpError('报名信息校验未通过', 422, { errors });
  }

  return prisma.$transaction(async (tx) => {
    // 行锁 + 状态重检：与审批路径一致。避免“点击提交”按钮后并行路径（如领导改姓名）造成
    // status 已变后还提交，或者并发提交多次产生重复 submittedAt。
    await tx.$queryRaw`SELECT id FROM event_teams WHERE id = ${teamId} FOR UPDATE`;
    const team = await tx.eventTeam.findUnique({ where: { id: teamId } });
    if (!team) throw new HttpError('参赛单位不存在', 404);
    if (team.status !== 'DRAFT' && team.status !== 'REJECTED') {
      throw new HttpError('当前状态不可提交', 409);
    }
    const updated = await tx.eventTeam.update({
      where: { id: teamId },
      data: {
        status: 'SUBMITTED',
        submittedAt: new Date(),
        rejectionNote: null,
        version: { increment: 1 },
      },
    });
    await writeAudit(
      teamId,
      'STATUS_CHANGED',
      { actorType: 'TEAM_LEADER', actorLabel },
      {
        fromStatus: team.status,
        toStatus: 'SUBMITTED',
      },
      tx
    );
    return updated;
  });
};
