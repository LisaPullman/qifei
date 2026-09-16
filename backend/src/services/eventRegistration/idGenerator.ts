import { Prisma } from '@prisma/client';

import prisma from '../../config/prisma';
import { HttpError } from '../../utils/errors';

/**
 * 6 位随机参赛单位 ID 颁发。
 * 唯一性由 team_code UNIQUE 索引保证；冲突重试最多 10 次，仍失败返回 503。
 *
 * 注意：create 负责预占 ID，调用方必须把其余字段通过 update 补齐，
 * 否则会因 fullName/leaderName 等非空约束失败 —— 这里以事务方式一次性写入。
 */
export const allocateTeamCode = async (
  data: Omit<Prisma.EventTeamCreateInput, 'teamCode'>
): Promise<{ id: number; teamCode: string }> => {
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = String(100000 + Math.floor(Math.random() * 900000));
    try {
      const row = await prisma.eventTeam.create({
        data: { teamCode: candidate, ...data } as Prisma.EventTeamCreateInput,
        select: { id: true, teamCode: true },
      });
      return row;
    } catch (error: any) {
      // P2002 = 唯一约束冲突 → 换一个候选重试；其余错误直接抛出
      if (error?.code !== 'P2002' || error?.meta?.target?.includes('id')) {
        throw error;
      }
    }
  }
  throw new HttpError('系统繁忙，请稍后再试', 503);
};

/** 管理员重置 ID：优先使用指定候选，冲突则自动生成 */
export const reallocateTeamCode = async (preferredCode?: string): Promise<string> => {
  if (preferredCode) {
    if (!/^\d{6}$/.test(preferredCode)) {
      throw new HttpError('参赛单位 ID 必须为 6 位数字', 400);
    }
    const exists = await prisma.eventTeam.findUnique({ where: { teamCode: preferredCode } });
    if (exists) {
      throw new HttpError('该 ID 已被占用，请更换', 409);
    }
    return preferredCode;
  }
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = String(100000 + Math.floor(Math.random() * 900000));
    const exists = await prisma.eventTeam.findUnique({ where: { teamCode: candidate } });
    if (!exists) return candidate;
  }
  throw new HttpError('系统繁忙，请稍后再试', 503);
};
