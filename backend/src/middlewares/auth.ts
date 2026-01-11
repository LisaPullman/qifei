import { NextFunction, Request, Response } from 'express';

import { HttpError } from '../utils/errors';
import { verifyToken } from '../utils/jwt';

export const requireAuth = (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new HttpError('Unauthorized', 401));
  }

  const token = header.replace('Bearer ', '').trim();

  try {
    const payload = verifyToken(token) as { id: number; phone: string; name: string; role: string };
    req.user = { id: payload.id, phone: payload.phone, name: payload.name, role: payload.role as any };
    return next();
  } catch (error) {
    return next(new HttpError('Unauthorized', 401));
  }
};
