import { NextFunction, Request, Response } from 'express';

import { HttpError } from '../utils/errors';

export const requireAdmin = (req: Request, _res: Response, next: NextFunction) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return next(new HttpError('Forbidden', 403));
  }
  return next();
};
