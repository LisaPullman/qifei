import prisma from '../../config/prisma';
import { HttpError } from '../../utils/errors';
import { writeAudit, diffFields } from './auditService';
import { encryptIdNumber, idNumberHash, idNumberLast4, isValidChineseIdNumber } from './encryption';

export interface UpsertInstructorInput {
  name: string;
  instructorNo?: string | null;
  idNumber?: string | null;
  phone?: string | null;
}

/**
 * 单位内教官身份证去重：依赖 id_number_hash 列上的 UNIQUE 索引（O(1)），
 * 由 SELECT ... FOR UPDATE 锁住 team 行防护并发。
 */
export const assertInstructorIdUniqueInTeam = async (
  teamId: number,
  idNumberPlain: string,
  excludeInstructorId?: number
): Promise<void> => {
  const hash = idNumberHash(idNumberPlain);
  const existing = await prisma.eventInstructor.findFirst({
    where: {
      teamId,
      idNumberHash: hash,
      ...(excludeInstructorId ? { id: { not: excludeInstructorId } } : {}),
    },
    select: { id: true },
  });
  if (existing) {
    throw new HttpError('该教官身份证号已在本参赛单位登记', 409);
  }
};

export const createInstructor = async (
  teamId: number,
  input: UpsertInstructorInput,
  actorLabel: string
) => {
  const name = input.name.trim();
  if (!name) throw new HttpError('教官姓名不能为空', 400);

  const idNumber = input.idNumber?.trim() || null;
  if (idNumber && !isValidChineseIdNumber(idNumber)) {
    throw new HttpError('教官身份证号格式不正确', 400);
  }

  const instructor = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM event_teams WHERE id = ${teamId} FOR UPDATE`;
    if (idNumber) {
      await assertInstructorIdUniqueInTeam(teamId, idNumber);
    }
    const created = await tx.eventInstructor.create({
      data: {
        teamId,
        name,
        instructorNo: input.instructorNo?.trim() || null,
        idNumberEncrypted: idNumber ? encryptIdNumber(idNumber) : null,
        idNumberHash: idNumber ? idNumberHash(idNumber) : null,
        idNumberLast4: idNumber ? idNumberLast4(idNumber) : null,
        phone: input.phone?.trim() || null,
      },
    });
    await tx.eventTeam.update({ where: { id: teamId }, data: { version: { increment: 1 } } });
    await writeAudit(
      teamId,
      'INSTRUCTOR_CREATED',
      { actorType: 'TEAM_LEADER', actorLabel },
      {
        instructorId: created.id,
        name,
      },
      tx
    );
    return created;
  });

  return instructor;
};

export const updateInstructor = async (
  teamId: number,
  instructorId: number,
  input: Partial<UpsertInstructorInput>,
  actorLabel: string
) => {
  const existing = await prisma.eventInstructor.findFirst({ where: { id: instructorId, teamId } });
  if (!existing) throw new HttpError('教官不存在', 404);

  const idNumber = input.idNumber !== undefined ? input.idNumber?.trim() || null : undefined;
  if (idNumber) {
    if (!isValidChineseIdNumber(idNumber)) throw new HttpError('教官身份证号格式不正确', 400);
  }

  const updated = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM event_teams WHERE id = ${teamId} FOR UPDATE`;
    if (idNumber) {
      await assertInstructorIdUniqueInTeam(teamId, idNumber, instructorId);
    }
    const before = {
      name: existing.name,
      instructorNo: existing.instructorNo,
      phone: existing.phone,
      hasIdNumber: !!existing.idNumberEncrypted,
    };
    const row = await tx.eventInstructor.update({
      where: { id: instructorId },
      data: {
        ...(input.name !== undefined ? { name: input.name.trim() } : {}),
        ...(input.instructorNo !== undefined ? { instructorNo: input.instructorNo?.trim() || null } : {}),
        ...(idNumber !== undefined
          ? {
              idNumberEncrypted: idNumber ? encryptIdNumber(idNumber) : null,
              idNumberHash: idNumber ? idNumberHash(idNumber) : null,
              idNumberLast4: idNumber ? idNumberLast4(idNumber) : null,
            }
          : {}),
        ...(input.phone !== undefined ? { phone: input.phone?.trim() || null } : {}),
      },
    });
    await tx.eventTeam.update({ where: { id: teamId }, data: { version: { increment: 1 } } });

    const after = {
      name: row.name,
      instructorNo: row.instructorNo,
      phone: row.phone,
      hasIdNumber: !!row.idNumberEncrypted,
    };
    const diff = diffFields(before, after, ['name', 'instructorNo', 'phone', 'hasIdNumber']);
    await writeAudit(
      teamId,
      'INSTRUCTOR_UPDATED',
      { actorType: 'TEAM_LEADER', actorLabel },
      { instructorId, diff },
      tx
    );
    return row;
  });

  return updated;
};

/** 同单位教官自动联想（新增学员时输入教官姓名模糊检索） */
export const lookupInstructors = async (teamId: number, keyword: string) => {
  const trimmed = keyword.trim();
  return prisma.eventInstructor.findMany({
    where: {
      teamId,
      ...(trimmed
        ? { OR: [{ name: { contains: trimmed } }, { instructorNo: { contains: trimmed } }] }
        : {}),
    },
    select: { id: true, name: true, instructorNo: true, phone: true },
    take: 10,
    orderBy: { id: 'asc' },
  });
};
