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
        const messages = error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
        throw new HttpError(messages, 400);
      }
      next(error);
    }
  };
};
