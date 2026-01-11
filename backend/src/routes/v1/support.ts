import { Router } from 'express';

import prisma from '../../config/prisma';
import { requireAuth } from '../../middlewares/auth';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';

const router = Router();

router.get(
  '/messages',
  requireAuth,
  asyncHandler(async (req, res) => {
    const messages = await prisma.supportMessage.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'asc' }
    });
    res.json(messages);
  })
);

router.post(
  '/messages',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { message } = req.body as { message?: string };
    if (!message) throw new HttpError('Message is required', 400);

    const saved = await prisma.supportMessage.create({
      data: { userId: req.user!.id, message, isFromUser: true }
    });
    res.json(saved);
  })
);

export default router;
