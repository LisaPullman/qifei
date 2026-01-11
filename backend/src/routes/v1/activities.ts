import { Router } from 'express';

import prisma from '../../config/prisma';
import { requireAuth } from '../../middlewares/auth';
import { createActivityOrder } from '../../services/orderService';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const activities = await prisma.activity.findMany({ orderBy: { startTime: 'desc' } });
    res.json(activities);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const activity = await prisma.activity.findUnique({ where: { id: Number(req.params.id) } });
    if (!activity) throw new HttpError('Activity not found', 404);
    res.json(activity);
  })
);

router.post(
  '/:id/register',
  requireAuth,
  asyncHandler(async (req, res) => {
    const activityId = Number(req.params.id);
    const { contactPhone } = req.body as { contactPhone?: string };
    if (!contactPhone) throw new HttpError('contactPhone is required', 400);

    const order = await createActivityOrder({
      userId: req.user!.id,
      activityId,
      contactPhone
    });

    res.json(order);
  })
);

export default router;
