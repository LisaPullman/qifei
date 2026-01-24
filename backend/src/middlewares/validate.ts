import { Request, Response, NextFunction } from 'express';
import { ZodError, ZodSchema } from 'zod';

import { HttpError } from '../utils/errors';

export const validate = (schema: ZodSchema) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issues = error.issues ?? (error as any).errors ?? [];
        const messages = issues
          .map((e: { path?: (string | number)[]; message?: string }) => {
            const path = Array.isArray(e.path) ? e.path.join('.') : '';
            const message = e.message ?? 'Invalid request';
            return path ? `${path}: ${message}` : message;
          })
          .join(', ');
        throw new HttpError(messages || 'Invalid request', 400);
      }
      next(error);
    }
  };
};
