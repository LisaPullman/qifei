import { HttpError } from '../utils/errors';
import { generateCode, isValidPhone } from '../utils/phone';
import { signRefreshToken, signToken, verifyRefreshToken } from '../utils/jwt';

import env from '../config/env';
import logger from '../utils/logger';

const DEFAULT_ADMIN_USERNAME = process.env.DEFAULT_ADMIN_USERNAME || 'admin';
const DEFAULT_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD || 'admin';

const adminUser = {
  id: 1,
  phone: DEFAULT_ADMIN_USERNAME,
  name: 'Administrator',
  role: 'ADMIN',
};

export const sendCode = async (phone: string) => {
  if (!isValidPhone(phone)) {
    throw new HttpError('Invalid phone number', 400);
  }
  const code = await generateCode(phone);

  if (env.nodeEnv === 'development') {
    logger.info(`Verification code for ${phone}: ${code}`);
  }

  return {
    phone,
    message: 'Verification code sent successfully',
    expiresIn: 300
  };
};

export const registerUser = async (payload: {
  phone: string;
  password: string;
  name: string;
  code: string;
  email?: string;
}) => {
  void payload;
  throw new HttpError('Registration is not supported', 403);
};

export const loginUser = async (payload: { identifier: string; password: string }) => {
  const isAdminLogin =
    payload.identifier === DEFAULT_ADMIN_USERNAME && payload.password === DEFAULT_ADMIN_PASSWORD;

  if (!isAdminLogin) {
    throw new HttpError('Invalid credentials', 401);
  }

  const token = signToken(adminUser);
  const refreshToken = signRefreshToken({ id: adminUser.id, role: adminUser.role });

  return { user: adminUser, token, refreshToken };
};

export const refreshTokens = async (refreshToken: string) => {
  const payload = verifyRefreshToken(refreshToken) as { id?: number; role?: string };
  if (payload?.id !== adminUser.id) {
    throw new HttpError('Invalid refresh token', 401);
  }
  const token = signToken(adminUser);
  const newRefresh = signRefreshToken({ id: adminUser.id, role: adminUser.role });
  return { token, refreshToken: newRefresh };
};

export const getProfile = async (userId: number) => {
  if (userId !== adminUser.id) {
    throw new HttpError('Unauthorized', 401);
  }
  return adminUser;
};

export const updateProfile = async (
  userId: number,
  payload: { name?: string; email?: string; phone?: string }
) => {
  void payload;
  if (userId !== adminUser.id) {
    throw new HttpError('Unauthorized', 401);
  }
  throw new HttpError('Profile update is not supported', 403);
};
