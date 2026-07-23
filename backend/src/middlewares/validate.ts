import { Request, Response, NextFunction } from 'express';
import { ZodError, ZodSchema } from 'zod';

import { HttpError } from '../utils/errors';

export const validate = (schema: ZodSchema, where: 'body' | 'query' | 'params' = 'body') => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse(req[where]);
      // 把校验/转换后的值（例如 .transform(Number)）写回，供后续 handler 使用
      if (where === 'params') req.params = parsed as any;
      else if (where === 'query') req.query = parsed as any;
      else req.body = parsed;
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
