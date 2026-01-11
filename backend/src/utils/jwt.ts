import jwt from 'jsonwebtoken';

import env from '../config/env';

export const signToken = (payload: object) =>
  jwt.sign(payload, env.jwtSecret, { expiresIn: env.tokenExpiresIn });

export const signRefreshToken = (payload: object) =>
  jwt.sign(payload, env.jwtRefreshSecret, { expiresIn: env.refreshTokenExpiresIn });

export const verifyToken = (token: string) => jwt.verify(token, env.jwtSecret);

export const verifyRefreshToken = (token: string) =>
  jwt.verify(token, env.jwtRefreshSecret);
