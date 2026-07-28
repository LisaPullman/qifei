import { Router } from 'express';

import { requireAuth } from '../../middlewares/auth';
import { sendCodeRateLimit, registerRateLimit, loginRateLimit } from '../../middlewares/rateLimit';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  getProfile,
  loginUser,
  refreshTokens,
  registerUser,
  sendCode,
  updateProfile
} from '../../services/authService';
import {
  sendCodeSchema,
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  updateProfileSchema
} from '../../validators/authValidators';

const router = Router();

router.post(
  '/send-code',
  sendCodeRateLimit,
  validate(sendCodeSchema),
  asyncHandler(async (req, res) => {
    const result = await sendCode(req.body.phone);
    res.json(result);
  })
);

router.post(
  '/register',
  registerRateLimit,
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const result = await registerUser(req.body);
    res.json(result);
  })
);

router.post(
  '/login',
  loginRateLimit,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const result = await loginUser(req.body);
    res.json(result);
  })
);

router.post(
  '/logout',
  asyncHandler(async (_req, res) => {
    res.json({ success: true });
  })
);

router.post(
  '/refresh-token',
  validate(refreshTokenSchema),
  asyncHandler(async (req, res) => {
    const result = await refreshTokens(req.body.refreshToken);
    res.json(result);
  })
);

router.get(
  '/profile',
  requireAuth,
  asyncHandler(async (req, res) => {
    const profile = await getProfile(req.user!.id);
    res.json(profile);
  })
);

router.put(
  '/profile',
  requireAuth,
  validate(updateProfileSchema),
  asyncHandler(async (req, res) => {
    const profile = await updateProfile(req.user!.id, req.body);
    res.json(profile);
  })
);

export default router;
