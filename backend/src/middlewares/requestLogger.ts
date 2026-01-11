import { NextFunction, Request, Response } from 'express';

import logger from '../utils/logger';
import env from '../config/env';

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m'
};

const getStatusColor = (status: number): string => {
  if (status >= 500) return colors.red;
  if (status >= 400) return colors.yellow;
  if (status >= 300) return colors.cyan;
  return colors.green;
};

const getMethodColor = (method: string): string => {
  const colors: Record<string, string> = {
    GET: '\x1b[36m',    // cyan
    POST: '\x1b[32m',   // green
    PUT: '\x1b[33m',    // yellow
    PATCH: '\x1b[33m',  // yellow
    DELETE: '\x1b[31m', // red
    OPTIONS: '\x1b[90m' // gray
  };
  return colors[method] || colors.reset;
};

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();

  // Log request details
  if (env.nodeEnv === 'development') {
    logger.debug('Incoming request', {
      requestId: req.id,
      method: req.method,
      path: req.originalUrl,
      ip: req.ip,
      userAgent: req.headers['user-agent']
    });
  }

  // Listen for response finish
  res.on('finish', () => {
    const duration = Date.now() - start;
    const status = res.statusCode;
    const contentLength = res.getHeader('content-length') || 0;

    // Structured logging
    const logData = {
      requestId: req.id,
      method: req.method,
      path: req.originalUrl,
      status,
      duration: `${duration}ms`,
      contentLength: `${contentLength} bytes`,
      ip: req.ip
    };

    // Determine log level based on status code
    if (status >= 500) {
      logger.error('Request failed', logData);
    } else if (status >= 400) {
      logger.warn('Request error', logData);
    } else if (duration > 1000) {
      logger.warn('Slow request', logData);
    } else {
      logger.info('Request completed', logData);
    }

    // Pretty console output in development
    if (env.nodeEnv === 'development') {
      const statusColor = getStatusColor(status);
      const methodColor = getMethodColor(req.method);
      const durationColor = duration > 1000 ? colors.yellow : colors.gray;

      console.log(
        `${colors.gray}[${req.id}]${colors.reset} ` +
        `${methodColor}${req.method}${colors.reset} ` +
        `${req.originalUrl} ` +
        `${statusColor}${status}${colors.reset} ` +
        `${durationColor}${duration}ms${colors.reset} ` +
        `${colors.gray}${contentLength} bytes${colors.reset}`
      );
    }
  });

  next();
};
