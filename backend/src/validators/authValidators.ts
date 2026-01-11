import { z } from 'zod';

export const sendCodeSchema = z.object({
  phone: z.string().regex(/^1\d{10}$/, 'Invalid phone number format')
});

export const registerSchema = z.object({
  phone: z.string().regex(/^1\d{10}$/, 'Invalid phone number format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(1, 'Name is required').max(100, 'Name is too long'),
  code: z.string().regex(/^\d{6}$/, 'Invalid verification code'),
  email: z.string().email('Invalid email format').optional().nullable()
});

export const loginSchema = z.object({
  identifier: z.string().min(1, 'Identifier is required'),
  password: z.string().min(1, 'Password is required')
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required')
});

export const updateProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  email: z.string().email().optional().nullable(),
  phone: z.string().regex(/^1\d{10}$/).optional()
});

export type SendCodeInput = z.infer<typeof sendCodeSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
