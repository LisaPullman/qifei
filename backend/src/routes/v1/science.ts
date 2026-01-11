import { Router } from 'express';

import logger from '../../utils/logger';
import prisma from '../../config/prisma';
import { getCache, setCache } from '../../config/redis';
import { requireAuth } from '../../middlewares/auth';
import { requireStudentOwnership, validateScore } from '../../middlewares/studentOwnership';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const category = req.query.category as string | undefined;
    const cacheKey = `science:list:${category || 'all'}`;
    const cached = await getCache(cacheKey);
    if (cached) {
      res.json(JSON.parse(cached));
      return;
    }
    const contents = await prisma.scienceContent.findMany({
      where: {
        isPublished: true,
        ...(category ? { category } : {})
      },
      orderBy: { publishedAt: 'desc' }
    });
    await setCache(cacheKey, JSON.stringify(contents), 60);
    res.json(contents);
  })
);

router.get(
  '/category/:type',
  asyncHandler(async (req, res) => {
    const type = req.params.type;
    const contents = await prisma.scienceContent.findMany({
      where: { category: type, isPublished: true },
      orderBy: { publishedAt: 'desc' }
    });
    res.json(contents);
  })
);

router.get(
  '/challenges',
  asyncHandler(async (_req, res) => {
    const challenges = await prisma.challenge.findMany({ orderBy: { orderIndex: 'asc' } });
    res.json(challenges);
  })
);

router.post(
  '/challenges/:id/complete',
  requireAuth,
  requireStudentOwnership,
  asyncHandler(async (req, res) => {
    const challengeId = Number(req.params.id);
    const { score } = req.body as { score?: number };

    if (score === undefined) {
      throw new HttpError('Score is required', 400);
    }

    // Validate score is within acceptable range
    const validatedScore = validateScore(score, challengeId);

    // Verify challenge exists
    const challenge = await prisma.challenge.findUnique({
      where: { id: challengeId }
    });

    if (!challenge) {
      throw new HttpError('Challenge not found', 404);
    }

    const studentId = req.studentId!;

    logger.info('Challenge completion attempt', {
      userId: req.user!.id,
      studentId,
      challengeId,
      score: validatedScore
    });

    const progress = await prisma.challengeProgress.upsert({
      where: { studentId_challengeId: { studentId, challengeId } },
      update: {
        score: validatedScore,
        isCompleted: validatedScore >= challenge.passingScore,
        completedAt: new Date()
      },
      create: {
        studentId,
        challengeId,
        score: validatedScore,
        isCompleted: validatedScore >= challenge.passingScore,
        completedAt: new Date()
      }
    });

    res.json(progress);
  })
);

router.get(
  '/challenges/progress',
  requireAuth,
  asyncHandler(async (req, res) => {
    const studentId = Number(req.query.studentId);
    if (!studentId) throw new HttpError('studentId is required', 400);

    // Verify student belongs to authenticated user
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { parentId: true }
    });

    if (!student) {
      throw new HttpError('Student not found', 404);
    }

    if (student.parentId !== req.user!.id) {
      throw new HttpError('Access denied: You do not have permission to access this student\'s data', 403);
    }

    const progress = await prisma.challengeProgress.findMany({
      where: { studentId },
      include: { challenge: true },
      orderBy: { completedAt: 'desc' }
    });
    res.json(progress);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const content = await prisma.scienceContent.findUnique({ where: { id: Number(req.params.id) } });
    if (!content) throw new HttpError('Content not found', 404);
    res.json(content);
  })
);

export default router;
