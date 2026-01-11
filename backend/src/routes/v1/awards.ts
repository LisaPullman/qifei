import { Router } from 'express';

import prisma from '../../config/prisma';
import { requireAuth } from '../../middlewares/auth';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';

const router = Router();

router.get(
  '/certificates',
  requireAuth,
  asyncHandler(async (req, res) => {
    const certificates = await prisma.certificate.findMany({
      where: { student: { parentId: req.user!.id } },
      include: { student: true }
    });
    res.json(certificates);
  })
);

router.get(
  '/badges',
  requireAuth,
  asyncHandler(async (req, res) => {
    const badges = await prisma.badge.findMany({
      where: { student: { parentId: req.user!.id } },
      include: { student: true }
    });
    res.json(badges);
  })
);

router.get(
  '/certificates/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const certificate = await prisma.certificate.findFirst({
      where: { id: Number(req.params.id), student: { parentId: req.user!.id } },
      include: { student: true }
    });
    if (!certificate) throw new HttpError('Certificate not found', 404);
    res.json(certificate);
  })
);

router.get(
  '/badges/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const badge = await prisma.badge.findFirst({
      where: { id: Number(req.params.id), student: { parentId: req.user!.id } },
      include: { student: true }
    });
    if (!badge) throw new HttpError('Badge not found', 404);
    res.json(badge);
  })
);

export default router;
