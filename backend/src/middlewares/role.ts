import { Request, Response, NextFunction } from 'express';

import { HttpError } from '../utils/errors';
import { UserRole } from '@prisma/client';

export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new HttpError('Unauthorized', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new HttpError('Forbidden: insufficient permissions', 403));
    }

    next();
  };
};

export const requireAdmin = requireRole(UserRole.ADMIN);
