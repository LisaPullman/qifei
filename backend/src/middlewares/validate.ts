import { Request, Response, NextFunction } from 'express';
import { ZodError, ZodSchema } from 'zod';

import { HttpError } from '../utils/errors';

export const validate = (schema: ZodSchema, where: 'body' | 'query' | 'params' = 'body') => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse(req[where]);
      // 把校验/转换后的值（例如 .transform(Number)）写回，供后续 handler 使用
      if (where === 'params') req.params = parsed as any;
      else if (where === 'query') {
        // Express 5 的 req.query 是 getter-only 且每次访问返回新对象，
        // 无法写回；校验后的值挂到 req.validatedQuery，handler 优先读取它。
        (req as any).validatedQuery = parsed;
      } else req.body = parsed;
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
