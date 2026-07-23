import { Router } from 'express';

import prisma from '../../config/prisma';
import { requireAuth } from '../../middlewares/auth';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';
import { invalidateCache } from '../../middlewares/cache';
import { validate } from '../../middlewares/validate';
import { createStudentSchema, studentParamsSchema } from '../../validators/studentValidators';

const router = Router();

// 仅管理员可见的完整档案（含身份证、监护人、家庭住址等敏感字段）
const ADMIN_STUDENT_SELECT = {
  id: true,
  name: true,
  birthDate: true,
  school: true,
  gradeLevel: true,
  photoUrl: true,
  isPublicPhoto: true,
  studentNo: true,
  homeAddress: true,
  guardianName: true,
  guardianEmployer: true,
  guardianJobTitle: true,
  guardianPhone: true,
  idNumber: true,
  createdAt: true,
  updatedAt: true,
  user: { select: { id: true, name: true, phone: true } },
} as const;

// 学员所属家长自己可见的档案（本人孩子，不含其他家长的隐私）
const OWNER_STUDENT_SELECT = {
  ...ADMIN_STUDENT_SELECT,
} as const;

const ensureOwnership = async (
  studentId: number,
  userId: number | undefined,
  isAdmin: boolean
) => {
  if (!isAdmin && !userId) {
    throw new HttpError('Authentication required', 401);
  }
  const student = await prisma.student.findFirst({
    where: isAdmin ? { id: studentId } : { id: studentId, userId },
    select: OWNER_STUDENT_SELECT,
  });
  if (!student) throw new HttpError('Student not found', 404);
  return student;
};

// 列表接口：管理员看全部（完整档案）；已登录家长只看自己名下学员；
// 未登录访问返回空列表，避免泄露学员敏感信息（身份证 / 监护人 / 住址等）。
// 不对该接口做响应缓存：缓存键不含用户身份，会导致不同身份命中同一份档案。
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const isAdmin = req.user?.role === 'ADMIN';
    const userId = req.user?.id;

    if (!isAdmin && !userId) {
      res.json([]);
      return;
    }

    const students = await prisma.student.findMany({
      where: isAdmin ? undefined : { userId },
      select: OWNER_STUDENT_SELECT,
      orderBy: { createdAt: 'desc' },
    });
    res.json(students);
  })
);

router.post(
  '/',
  requireAuth,
  validate(createStudentSchema),
  asyncHandler(async (req, res) => {
    const { parentId, ...data } = req.body; // 已校验

    const isAdmin = req.user?.role === 'ADMIN';
    // 请求体字段沿用 parentId（前端约定），落库时映射到 schema 的 userId
    const resolvedUserId = isAdmin ? parentId ?? req.user?.id : req.user!.id;

    if (!resolvedUserId) throw new HttpError('Missing parentId', 400);

    const student = await prisma.student.create({
      data: {
        ...data,
        userId: resolvedUserId,
        birthDate: new Date(data.birthDate),
      },
    });

    // Invalidate cache
    await invalidateCache('students:*');

    res.json(student);
  })
);

router.get(
  '/:id',
  validate(studentParamsSchema, 'params'),
  asyncHandler(async (req, res) => {
    const student = await ensureOwnership(
      Number(req.params.id),
      req.user?.id,
      req.user?.role === 'ADMIN'
    );
    res.json(student);
  })
);

router.put(
  '/:id',
  validate(studentParamsSchema, 'params'),
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    const isAdmin = req.user?.role === 'ADMIN';
    await ensureOwnership(studentId, req.user?.id, isAdmin);

    const {
      name,
      birthDate,
      school,
      gradeLevel,
      parentId,
      photoUrl,
      homeAddress,
      guardianName,
      guardianEmployer,
      guardianJobTitle,
      guardianPhone,
      idNumber
    } = req.body as {
      name?: string;
      birthDate?: string;
      school?: string;
      gradeLevel?: number;
      parentId?: number;
      photoUrl?: string;
      homeAddress?: string;
      guardianName?: string;
      guardianEmployer?: string;
      guardianJobTitle?: string;
      guardianPhone?: string;
      idNumber?: string;
    };

    const updated = await prisma.student.update({
      where: { id: studentId },
      data: {
        name,
        birthDate: birthDate ? new Date(birthDate) : undefined,
        school,
        gradeLevel,
        // 请求体 parentId → schema userId；仅管理员可改归属
        userId: isAdmin ? parentId : undefined,
        photoUrl,
        homeAddress,
        guardianName,
        guardianEmployer,
        guardianJobTitle,
        guardianPhone,
        idNumber
      }
    });

    // Invalidate cache
    await invalidateCache('students:*');

    res.json(updated);
  })
);

router.delete(
  '/:id',
  validate(studentParamsSchema, 'params'),
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    await ensureOwnership(studentId, req.user?.id, req.user?.role === 'ADMIN');
    await prisma.student.delete({ where: { id: studentId } });

    // Invalidate cache
    await invalidateCache('students:*');

    res.json({ success: true });
  })
);

router.get(
  '/:id/schedule',
  validate(studentParamsSchema, 'params'),
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    await ensureOwnership(studentId, req.user?.id, req.user?.role === 'ADMIN');
    const schedules = await prisma.schedule.findMany({
      where: { attendances: { some: { studentId } } },
      include: { course: true },
      orderBy: { startTime: 'asc' }
    });
    res.json(schedules);
  })
);

router.get(
  '/:id/attendance',
  validate(studentParamsSchema, 'params'),
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    await ensureOwnership(studentId, req.user?.id, req.user?.role === 'ADMIN');
    const attendance = await prisma.attendance.findMany({
      where: { studentId },
      include: { schedule: true },
      orderBy: { attendanceDate: 'desc' }
    });
    res.json(attendance);
  })
);

router.get(
  '/:id/training',
  validate(studentParamsSchema, 'params'),
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    await ensureOwnership(studentId, req.user?.id, req.user?.role === 'ADMIN');
    const training = await prisma.trainingRecord.findMany({
      where: { studentId },
      include: { course: true },
      orderBy: { trainingDate: 'desc' }
    });
    res.json(training);
  })
);

router.get(
  '/:id/grades',
  validate(studentParamsSchema, 'params'),
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    await ensureOwnership(studentId, req.user?.id, req.user?.role === 'ADMIN');
    const grades = await prisma.grade.findMany({
      where: { studentId },
      include: { course: true },
      orderBy: { examDate: 'desc' }
    });
    res.json(grades);
  })
);

export default router;
