import { HttpError } from '../utils/errors';
import { generateCode, isValidPhone, verifyCode } from '../utils/phone';
import { signRefreshToken, signToken, verifyRefreshToken } from '../utils/jwt';
import { hashPassword, comparePassword } from '../utils/password';

import env from '../config/env';
import logger from '../utils/logger';
import prisma from '../config/prisma';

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
  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { phone: payload.phone }
  });

  if (existingUser) {
    throw new HttpError('User already exists', 400);
  }

  // 校验手机号格式与短信验证码（防止用未持有的手机号注册）
  if (!isValidPhone(payload.phone)) {
    throw new HttpError('Invalid phone number', 400);
  }
  const codeValid = await verifyCode(payload.phone, payload.code);
  if (!codeValid) {
    throw new HttpError('验证码无效或已过期', 400);
  }

  // Hash password
  const passwordHash = await hashPassword(payload.password);

  // Create user
  const user = await prisma.user.create({
    data: {
      phone: payload.phone,
      passwordHash,
      name: payload.name,
      email: payload.email,
      role: 'PARENT'
    },
    select: {
      id: true,
      phone: true,
      name: true,
      email: true,
      role: true
    }
  });

  // Generate tokens
  const token = signToken(user);
  const refreshToken = signRefreshToken({ id: user.id, role: user.role });

  return { user, token, refreshToken };
};

export const loginUser = async (payload: { identifier: string; password: string }) => {
  // Find user by phone or email
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { phone: payload.identifier },
        { email: payload.identifier }
      ],
      isActive: true
    }
  });

  if (!user) {
    throw new HttpError('Invalid credentials', 401);
  }

  // Verify password
  const isValidPassword = await comparePassword(payload.password, user.passwordHash);
  if (!isValidPassword) {
    throw new HttpError('Invalid credentials', 401);
  }

  // Prepare user object for response
  const userResponse = {
    id: user.id,
    phone: user.phone,
    name: user.name,
    email: user.email,
    role: user.role
  };

  const token = signToken(userResponse);
  const refreshToken = signRefreshToken({ id: user.id, role: user.role });

  return { user: userResponse, token, refreshToken };
};

export const refreshTokens = async (refreshToken: string) => {
  const payload = verifyRefreshToken(refreshToken) as { id?: number; role?: string };

  if (!payload?.id) {
    throw new HttpError('Invalid refresh token', 401);
  }

  // Verify user still exists and is active
  const user = await prisma.user.findUnique({
    where: { id: payload.id },
    select: {
      id: true,
      phone: true,
      name: true,
      email: true,
      role: true,
      isActive: true
    }
  });

  if (!user || !user.isActive) {
    throw new HttpError('User not found or inactive', 401);
  }

  const userResponse = {
    id: user.id,
    phone: user.phone,
    name: user.name,
    email: user.email,
    role: user.role
  };

  const token = signToken(userResponse);
  const newRefresh = signRefreshToken({ id: user.id, role: user.role });
  return { token, refreshToken: newRefresh };
};

export const getProfile = async (userId: number) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      phone: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true
    }
  });

  if (!user) {
    throw new HttpError('User not found', 404);
  }

  if (!user.isActive) {
    throw new HttpError('User account is inactive', 403);
  }

  return user;
};

export const updateProfile = async (
  userId: number,
  payload: { name?: string; email?: string; phone?: string }
) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      phone: true,
      name: true,
      email: true,
      role: true,
      isActive: true
    }
  });

  if (!user || !user.isActive) {
    throw new HttpError('User not found or inactive', 404);
  }

  // Check if email/phone is already taken by another user
  if (payload.email || payload.phone) {
    const existingUser = await prisma.user.findFirst({
      where: {
        AND: [
          { id: { not: userId } },
          {
            OR: [
              payload.email ? { email: payload.email } : {},
              payload.phone ? { phone: payload.phone } : {}
            ].filter(Boolean)
          }
        ]
      }
    });

    if (existingUser) {
      throw new HttpError('Email or phone already in use', 400);
    }
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(payload.name && { name: payload.name }),
      ...(payload.email && { email: payload.email }),
      ...(payload.phone && { phone: payload.phone })
    },
    select: {
      id: true,
      phone: true,
      name: true,
      email: true,
      role: true
    }
  });

  return updatedUser;
};
