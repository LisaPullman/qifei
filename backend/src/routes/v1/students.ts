import { Router } from 'express';

import prisma from '../../config/prisma';
import { requireAuth } from '../../middlewares/auth';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';

const router = Router();

const ensureOwnership = async (studentId: number, parentId: number) => {
  const student = await prisma.student.findFirst({ where: { id: studentId, parentId } });
  if (!student) throw new HttpError('Student not found', 404);
  return student;
};

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const students = await prisma.student.findMany({ where: { parentId: req.user!.id } });
    res.json(students);
  })
);

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { name, birthDate, school, gradeLevel } = req.body as {
      name?: string;
      birthDate?: string;
      school?: string;
      gradeLevel?: number;
    };
    if (!name || !birthDate) throw new HttpError('Missing fields', 400);

    const student = await prisma.student.create({
      data: {
        parentId: req.user!.id,
        name,
        birthDate: new Date(birthDate),
        school,
        gradeLevel
      }
    });
    res.json(student);
  })
);

router.get(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const student = await ensureOwnership(Number(req.params.id), req.user!.id);
    res.json(student);
  })
);

router.put(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    await ensureOwnership(studentId, req.user!.id);

    const updated = await prisma.student.update({
      where: { id: studentId },
      data: req.body
    });
    res.json(updated);
  })
);

router.get(
  '/:id/schedule',
  requireAuth,
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    await ensureOwnership(studentId, req.user!.id);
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
  requireAuth,
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    await ensureOwnership(studentId, req.user!.id);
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
  requireAuth,
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    await ensureOwnership(studentId, req.user!.id);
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
  requireAuth,
  asyncHandler(async (req, res) => {
    const studentId = Number(req.params.id);
    await ensureOwnership(studentId, req.user!.id);
    const grades = await prisma.grade.findMany({
      where: { studentId },
      include: { course: true },
      orderBy: { examDate: 'desc' }
    });
    res.json(grades);
  })
);

export default router;
