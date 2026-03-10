import { Router } from 'express';

import prisma from '../../config/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';
import { cache, invalidateCache } from '../../middlewares/cache';
import { validate } from '../../middlewares/validate';
import { createStudentSchema, updateStudentSchema, studentParamsSchema } from '../../validators/studentValidators';

const router = Router();

const ensureOwnership = async (
  studentId: number,
  parentId: number | undefined,
  isAdmin: boolean
) => {
  const student = await prisma.student.findFirst({
    where: isAdmin ? { id: studentId } : { id: studentId, parentId }
  });
  if (!student) throw new HttpError('Student not found', 404);
  return student;
};

router.get(
  '/',
  cache({ ttl: 60, keyPrefix: 'students' }), // Cache for 1 minute
  asyncHandler(async (req, res) => {
    const isAdmin = req.user?.role === 'ADMIN' || !req.user;
    const students = await prisma.student.findMany({
      where: isAdmin ? undefined : { parentId: req.user!.id },
      select: {
        id: true,
        name: true,
        birthDate: true,
        school: true,
        gradeLevel: true,
        photoUrl: true,
        homeAddress: true,
        guardianName: true,
        guardianEmployer: true,
        guardianJobTitle: true,
        guardianPhone: true,
        idNumber: true,
        createdAt: true,
        updatedAt: true,
        parent: {
          select: { id: true, name: true, phone: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(students);
  })
);

router.post(
  '/',
  validate(createStudentSchema),
  asyncHandler(async (req, res) => {
    const data = req.body; // Already validated

    const isAdmin = req.user?.role === 'ADMIN' || !req.user;
    const resolvedParentId = isAdmin ? data.parentId ?? req.user?.id : req.user!.id;

    if (!resolvedParentId) throw new HttpError('Missing parentId', 400);

    const student = await prisma.student.create({
      data: {
        ...data,
        parentId: resolvedParentId,
        birthDate: new Date(data.birthDate)
      }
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
      req.params.id, // Already converted to Number by schema
      req.user?.id,
      req.user?.role === 'ADMIN' || !req.user
    );
    res.json(student);
  })
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    const isAdmin = req.user?.role === 'ADMIN' || !req.user;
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
        parentId: isAdmin ? parentId : undefined,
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
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    await ensureOwnership(studentId, req.user?.id, req.user?.role === 'ADMIN' || !req.user);
    await prisma.student.delete({ where: { id: studentId } });

    // Invalidate cache
    await invalidateCache('students:*');

    res.json({ success: true });
  })
);

router.get(
  '/:id/schedule',
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    await ensureOwnership(studentId, req.user?.id, req.user?.role === 'ADMIN' || !req.user);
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
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    await ensureOwnership(studentId, req.user?.id, req.user?.role === 'ADMIN' || !req.user);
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
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    await ensureOwnership(studentId, req.user?.id, req.user?.role === 'ADMIN' || !req.user);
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
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    await ensureOwnership(studentId, req.user?.id, req.user?.role === 'ADMIN' || !req.user);
    const grades = await prisma.grade.findMany({
      where: { studentId },
      include: { course: true },
      orderBy: { examDate: 'desc' }
    });
    res.json(grades);
  })
);

export default router;
