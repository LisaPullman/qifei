import { NextFunction, Request, Response } from 'express';

import logger from '../utils/logger';
import { HttpError } from '../utils/errors';
import env from '../config/env';

// Enhanced error handler with better logging and response format
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  const httpError = err instanceof HttpError ? err : new HttpError('Internal server error', 500);

  // Log errors with context
  if (!(err instanceof HttpError)) {
    logger.error('Unhandled error', {
      message: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
      requestId: req.id
    });
  } else {
    logger.warn('HTTP error', {
      message: httpError.message,
      status: httpError.status,
      path: req.path,
      method: req.method,
      requestId: req.id
    });
  }

  const isDevelopment = env.nodeEnv === 'development';

  // details（如 422 字段级错误）属于业务协议的一部分，生产环境也需要返回给前端；
  // stack 是实现细节，仅在开发环境附带。
  res.status(httpError.status).json({
    success: false,
    error: {
      message: httpError.message,
      details: httpError.details ?? undefined,
      ...(isDevelopment && {
        status: httpError.status,
        stack: err.stack
      }),
      requestId: req.id
    }
  });
};

// Async handler wrapper to catch errors in async route handlers
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Not found handler for undefined routes
export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: {
      message: `Route ${req.method} ${req.path} not found`,
      status: 404,
      requestId: req.id
    }
  });
};
