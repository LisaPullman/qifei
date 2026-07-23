import prisma from '../config/prisma';

export const createStudentNumber = async () => {
  const prefix = `S${String(new Date().getFullYear()).slice(-2)}`;
  for (let offset = 0; offset < 10; offset += 1) {
    const last = await prisma.student.findFirst({ where: { studentNo: { startsWith: prefix } }, orderBy: { studentNo: 'desc' }, select: { studentNo: true } });
    const current = Number(last?.studentNo?.slice(prefix.length) || 0) + 1 + offset;
    const candidate = `${prefix}${String(current).padStart(6, '0')}`;
    if (!(await prisma.student.findUnique({ where: { studentNo: candidate } }))) return candidate;
  }
  throw new Error('Unable to allocate student number');
};

export const createInitialPassword = () => Array.from({ length: 8 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'.charAt(Math.floor(Math.random() * 57))).join('');
