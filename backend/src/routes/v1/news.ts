import { Router } from 'express';

import prisma from '../../config/prisma';
import { getCache, setCache } from '../../config/redis';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const cached = await getCache('news:list');
    if (cached) {
      res.json(JSON.parse(cached));
      return;
    }

    const news = await prisma.news.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: 'desc' }
    });
    await setCache('news:list', JSON.stringify(news), 60);
    res.json(news);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const item = await prisma.news.findUnique({ where: { id: Number(req.params.id) } });
    if (!item) throw new HttpError('News not found', 404);
    res.json(item);
  })
);

export default router;
