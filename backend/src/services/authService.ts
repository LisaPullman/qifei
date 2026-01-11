import prisma from '../config/prisma';
import { HttpError } from '../utils/errors';
import { comparePassword, hashPassword } from '../utils/password';
import { generateCode, isValidPhone, verifyCode } from '../utils/phone';
import { signRefreshToken, signToken, verifyRefreshToken } from '../utils/jwt';

import env from '../config/env';
import logger from '../utils/logger';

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
  if (!isValidPhone(payload.phone)) {
    throw new HttpError('Invalid phone number', 400);
  }
  const isCodeValid = await verifyCode(payload.phone, payload.code);
  if (!isCodeValid) {
    throw new HttpError('Invalid or expired verification code', 400);
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ phone: payload.phone }, { email: payload.email || undefined }] }
  });

  if (existing) {
    throw new HttpError('User already exists', 409);
  }

  const passwordHash = await hashPassword(payload.password);

  const user = await prisma.user.create({
    data: {
      phone: payload.phone,
      email: payload.email,
      name: payload.name,
      passwordHash
    }
  });

  const token = signToken({ id: user.id, phone: user.phone, name: user.name, role: user.role });
  const refreshToken = signRefreshToken({ id: user.id });

  return { user, token, refreshToken };
};

export const loginUser = async (payload: { identifier: string; password: string }) => {
  const defaultAdminUsername = process.env.DEFAULT_ADMIN_USERNAME || 'admin';
  const defaultAdminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin';

  let user = await prisma.user.findFirst({
    where: {
      OR: [{ phone: payload.identifier }, { email: payload.identifier }]
    }
  });

  const isDefaultAdminLogin =
    payload.identifier === defaultAdminUsername && payload.password === defaultAdminPassword;

  if (!user && isDefaultAdminLogin && env.nodeEnv !== 'production') {
    const passwordHash = await hashPassword(defaultAdminPassword);
    user = await prisma.user.create({
      data: {
        phone: defaultAdminUsername,
        name: 'Administrator',
        passwordHash,
        role: 'ADMIN',
        email: 'admin@qifeiaero.com'
      }
    });
  }

  if (!user) {
    throw new HttpError('Invalid credentials', 401);
  }

  const ok = await comparePassword(payload.password, user.passwordHash);
  if (!ok) {
    throw new HttpError('Invalid credentials', 401);
  }

  if (isDefaultAdminLogin && user.role !== 'ADMIN' && env.nodeEnv !== 'production') {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { role: 'ADMIN' }
    });
  }

  const token = signToken({ id: user.id, phone: user.phone, name: user.name, role: user.role });
  const refreshToken = signRefreshToken({ id: user.id });

  return { user, token, refreshToken };
};

export const refreshTokens = async (refreshToken: string) => {
  const payload = verifyRefreshToken(refreshToken) as { id: number };
  const user = await prisma.user.findUnique({ where: { id: payload.id } });
  if (!user) {
    throw new HttpError('Invalid refresh token', 401);
  }

  const token = signToken({ id: user.id, phone: user.phone, name: user.name, role: user.role });
  const newRefresh = signRefreshToken({ id: user.id });
  return { token, refreshToken: newRefresh };
};

export const getProfile = async (userId: number) =>
  prisma.user.findUnique({ where: { id: userId } });

export const updateProfile = async (
  userId: number,
  payload: { name?: string; email?: string; phone?: string }
) => {
  if (payload.phone && !isValidPhone(payload.phone)) {
    throw new HttpError('Invalid phone number', 400);
  }

  return prisma.user.update({ where: { id: userId }, data: payload });
};
