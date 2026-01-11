import { Router } from 'express';

import prisma from '../../config/prisma';
import { getCache, setCache } from '../../config/redis';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const category = req.query.category as string | undefined;
    const cacheKey = `products:list:${category || 'all'}`;
    const cached = await getCache(cacheKey);
    if (cached) {
      res.json(JSON.parse(cached));
      return;
    }
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        stock: { gt: 0 },
        ...(category ? { category } : {})
      },
      orderBy: { createdAt: 'desc' }
    });
    await setCache(cacheKey, JSON.stringify(products), 60);
    res.json(products);
  })
);

router.get(
  '/category/:type',
  asyncHandler(async (req, res) => {
    const type = req.params.type;
    const products = await prisma.product.findMany({
      where: { category: type, isActive: true, stock: { gt: 0 } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(products);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findUnique({ where: { id: Number(req.params.id) } });
    if (!product) throw new HttpError('Product not found', 404);
    res.json(product);
  })
);

export default router;
