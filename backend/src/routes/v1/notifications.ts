import { Router } from 'express';

import prisma from '../../config/prisma';
import { requireAuth } from '../../middlewares/auth';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';

const router = Router();

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(notifications);
  })
);

router.put(
  '/:id/read',
  requireAuth,
  asyncHandler(async (req, res) => {
    const notificationId = Number(req.params.id);
    const notification = await prisma.notification.findFirst({
      where: { id: notificationId, userId: req.user!.id }
    });
    if (!notification) throw new HttpError('Notification not found', 404);

    const updated = await prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true, readAt: new Date() }
    });
    res.json(updated);
  })
);

router.get(
  '/unread-count',
  requireAuth,
  asyncHandler(async (req, res) => {
    const count = await prisma.notification.count({
      where: { userId: req.user!.id, isRead: false }
    });
    res.json({ count });
  })
);

export default router;
