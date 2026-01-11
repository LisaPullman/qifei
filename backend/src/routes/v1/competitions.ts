import { CompetitionStatus } from '@prisma/client';
import { Router } from 'express';

import prisma from '../../config/prisma';
import { getCache, setCache } from '../../config/redis';
import { requireAuth } from '../../middlewares/auth';
import { createCompetitionOrder } from '../../services/orderService';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const cached = await getCache('competitions:list');
    if (cached) {
      res.json(JSON.parse(cached));
      return;
    }
    const competitions = await prisma.competition.findMany({ orderBy: { startDate: 'desc' } });
    await setCache('competitions:list', JSON.stringify(competitions), 60);
    res.json(competitions);
  })
);

router.get(
  '/reports',
  asyncHandler(async (_req, res) => {
    const cached = await getCache('competitions:reports');
    if (cached) {
      res.json(JSON.parse(cached));
      return;
    }
    const reports = await prisma.competition.findMany({
      where: { status: CompetitionStatus.COMPLETED },
      orderBy: { endDate: 'desc' }
    });
    await setCache('competitions:reports', JSON.stringify(reports), 60);
    res.json(reports);
  })
);

router.get(
  '/honors',
  asyncHandler(async (_req, res) => {
    const honors = await prisma.competitionRegistration.findMany({
      where: { rank: { not: null } },
      include: { student: true, competition: true },
      orderBy: [{ rank: 'asc' }, { score: 'desc' }]
    });
    res.json(honors);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const competition = await prisma.competition.findUnique({ where: { id: Number(req.params.id) } });
    if (!competition) throw new HttpError('Competition not found', 404);
    res.json(competition);
  })
);

router.post(
  '/:id/register',
  requireAuth,
  asyncHandler(async (req, res) => {
    const competitionId = Number(req.params.id);
    const { studentId, contactPhone } = req.body as {
      studentId?: number;
      contactPhone?: string;
    };
    if (!studentId || !contactPhone) throw new HttpError('Missing fields', 400);

    const order = await createCompetitionOrder({
      userId: req.user!.id,
      competitionId,
      studentId,
      contactPhone
    });

    res.json(order);
  })
);

export default router;
