import { Router } from 'express';

import prisma from '../../config/prisma';
import { requireAuth } from '../../middlewares/auth';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';

const router = Router();

router.post(
  '/add',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { productId, quantity } = req.body as { productId?: number; quantity?: number };
    if (!productId || !quantity) throw new HttpError('Missing fields', 400);

    const item = await prisma.cartItem.upsert({
      where: { userId_productId: { userId: req.user!.id, productId } },
      update: { quantity: { increment: quantity } },
      create: { userId: req.user!.id, productId, quantity }
    });
    res.json(item);
  })
);

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const items = await prisma.cartItem.findMany({
      where: { userId: req.user!.id },
      include: { product: true }
    });
    res.json(items);
  })
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const item = await prisma.cartItem.findFirst({ where: { id, userId: req.user!.id } });
    if (!item) throw new HttpError('Cart item not found', 404);
    await prisma.cartItem.delete({ where: { id } });
    res.json({ success: true });
  })
);

export default router;
