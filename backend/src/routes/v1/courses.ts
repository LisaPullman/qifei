import { CourseType, EnrollmentStatus } from '@prisma/client';
import { Router } from 'express';

import prisma from '../../config/prisma';
import { getCache, setCache } from '../../config/redis';
import { requireAuth } from '../../middlewares/auth';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';
import { createCourseOrder } from '../../services/orderService';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const type = req.query.type as CourseType | undefined;
    const cacheKey = `courses:list:${type || 'all'}`;
    const cached = await getCache(cacheKey);
    if (cached) {
      res.json(JSON.parse(cached));
      return;
    }
    const courses = await prisma.course.findMany({
      where: {
        isActive: true,
        ...(type ? { type } : {})
      },
      orderBy: { createdAt: 'desc' }
    });
    await setCache(cacheKey, JSON.stringify(courses), 60);
    res.json(courses);
  })
);

router.get(
  '/category/:type',
  asyncHandler(async (req, res) => {
    const type = req.params.type as CourseType;
    const courses = await prisma.course.findMany({ where: { type, isActive: true } });
    res.json(courses);
  })
);

router.get(
  '/my-courses',
  requireAuth,
  asyncHandler(async (req, res) => {
    const enrollments = await prisma.enrollment.findMany({
      where: { student: { parentId: req.user!.id } },
      include: { course: true },
      orderBy: { enrolledAt: 'desc' }
    });
    res.json(enrollments);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const courseId = Number(req.params.id);
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) throw new HttpError('Course not found', 404);
    res.json(course);
  })
);

router.post(
  '/:id/enroll',
  requireAuth,
  asyncHandler(async (req, res) => {
    const courseId = Number(req.params.id);
    const { studentId, contactPhone } = req.body as {
      studentId?: number;
      contactPhone?: string;
    };
    if (!studentId || !contactPhone) throw new HttpError('Missing fields', 400);

    const order = await createCourseOrder({
      userId: req.user!.id,
      courseId,
      studentId,
      contactPhone
    });
    res.json(order);
  })
);

router.get(
  '/:id/progress',
  requireAuth,
  asyncHandler(async (req, res) => {
    const courseId = Number(req.params.id);
    const studentId = Number(req.query.studentId);
    if (!studentId) throw new HttpError('studentId is required', 400);

    const enrollment = await prisma.enrollment.findFirst({
      where: { courseId, studentId, student: { parentId: req.user!.id } }
    });
    if (!enrollment) throw new HttpError('Enrollment not found', 404);
    res.json(enrollment);
  })
);

router.put(
  '/:id/progress',
  requireAuth,
  asyncHandler(async (req, res) => {
    const courseId = Number(req.params.id);
    const { studentId, progressPercentage } = req.body as {
      studentId?: number;
      progressPercentage?: number;
    };
    if (!studentId || progressPercentage === undefined) {
      throw new HttpError('Missing fields', 400);
    }
    if (progressPercentage < 0 || progressPercentage > 100) {
      throw new HttpError('Progress out of range', 400);
    }

    const enrollment = await prisma.enrollment.update({
      where: { studentId_courseId: { studentId, courseId } },
      data: {
        progressPercentage,
        status: progressPercentage === 100 ? EnrollmentStatus.COMPLETED : EnrollmentStatus.ACTIVE
      }
    });
    res.json(enrollment);
  })
);

export default router;
