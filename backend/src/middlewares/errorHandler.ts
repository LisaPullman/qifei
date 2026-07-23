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

  res.status(httpError.status).json({
    success: false,
    error: {
      message: httpError.message,
      ...(isDevelopment && {
        status: httpError.status,
        details: httpError.details ?? null,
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
