import { Router } from 'express';

import prisma from '../../config/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';

const router = Router();

router.get(
  '/info',
  asyncHandler(async (_req, res) => {
    const recent = await prisma.partnerApplication.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5
    });
    res.json({ recentApplications: recent });
  })
);

router.post(
  '/apply',
  asyncHandler(async (req, res) => {
    const { organizationName, contactName, contactPhone, contactEmail, description } = req.body as {
      organizationName?: string;
      contactName?: string;
      contactPhone?: string;
      contactEmail?: string;
      description?: string;
    };

    if (!organizationName || !contactName || !contactPhone || !contactEmail) {
      throw new HttpError('Missing required fields', 400);
    }

    const application = await prisma.partnerApplication.create({
      data: {
        organizationName,
        contactName,
        contactPhone,
        contactEmail,
        description: description || ''
      }
    });

    res.json(application);
  })
);

export default router;
