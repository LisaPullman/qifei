import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../utils/errors';
import logger from '../utils/logger';

interface RateLimitWindow {
  count: number;
  resetTime: number;
  blocked: boolean;
}

interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  keyPrefix?: string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
  trustProxy?: boolean;
}

const windows = new Map<string, RateLimitWindow>();

// Enhanced cleanup with logging
const cleanup = () => {
  const beforeSize = windows.size;
  const now = Date.now();

  for (const [key, window] of windows.entries()) {
    if (now > window.resetTime) {
      windows.delete(key);
    }
  }

  const afterSize = windows.size;
  if (beforeSize > afterSize) {
    logger.debug('Rate limit cleanup', { removed: beforeSize - afterSize, remaining: afterSize });
  }
};

// Run cleanup every minute
setInterval(cleanup, 60000);

// Enhanced identifier extraction with trust proxy support
const getIdentifier = (req: Request, trustProxy: boolean = false): string => {
  if (trustProxy) {
    // Check X-Forwarded-For header when behind a proxy
    const forwarded = req.headers['x-forwarded-for'];
    const realIp = req.headers['x-real-ip'];

    if (typeof forwarded === 'string') {
      return forwarded.split(',')[0].trim();
    }
    if (Array.isArray(forwarded) && forwarded.length > 0) {
      return forwarded[0].trim();
    }
    if (typeof realIp === 'string') {
      return realIp;
    }
  }

  return req.socket.remoteAddress || req.ip || 'unknown';
};

// Enhanced rate limiter with more options
export const rateLimit = (options: RateLimitOptions) => {
  const {
    windowMs,
    maxRequests,
    keyPrefix = 'rate-limit',
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
    trustProxy = false
  } = options;

  return (req: Request, res: Response, next: NextFunction) => {
    const identifier = getIdentifier(req, trustProxy);
    const key = `${keyPrefix}:${identifier}`;
    const now = Date.now();

    let windowData = windows.get(key);

    // Create new window if doesn't exist or expired
    if (!windowData || now > windowData.resetTime) {
      windowData = {
        count: 1,
        resetTime: now + windowMs,
        blocked: false
      };
      windows.set(key, windowData);
    } else if (!windowData.blocked) {
      windowData.count++;
    }

    // Calculate remaining requests and reset time
    const retryAfter = Math.ceil((windowData.resetTime - now) / 1000);
    const remaining = Math.max(0, maxRequests - windowData.count);

    // Set rate limit headers
    res.setHeader('X-RateLimit-Limit', maxRequests);
    res.setHeader('X-RateLimit-Remaining', remaining);
    res.setHeader('X-RateLimit-Reset', Math.ceil(windowData.resetTime / 1000));

    // Check if limit exceeded
    if (windowData.count > maxRequests) {
      windowData.blocked = true;
      res.setHeader('Retry-After', retryAfter);

      logger.warn('Rate limit exceeded', {
        identifier,
        key,
        count: windowData.count,
        max: maxRequests,
        retryAfter
      });

      throw new HttpError(
        `Too many requests. Please try again in ${retryAfter} seconds.`,
        429
      );
    }

    // Handle response to skip counting based on config
    if (skipSuccessfulRequests || skipFailedRequests) {
      const originalJson = res.json.bind(res);
      res.json = function (body) {
        const isSuccess = res.statusCode >= 200 && res.statusCode < 300;

        if ((skipSuccessfulRequests && isSuccess) || (skipFailedRequests && !isSuccess)) {
          windowData!.count--;
        }

        return originalJson(body);
      };
    }

    next();
  };
};

// Preset rate limiters for common use cases
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5,
  keyPrefix: 'auth',
  trustProxy: true
});

// 登录限流：本地校验、成本极低。单独窗口并放宽配额，
// 避免与发验证码/注册共享配额，且防止共享公网 IP（校园/机构 NAT）下误伤学生。
export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 30,
  keyPrefix: 'auth-login',
  trustProxy: true
});

// 考试学生登录限流：使用统一密码，无暴力破解风险，但存在整班集中同时登录的场景，
// 配额需更宽松；独立窗口避免挤占其他 auth 接口。
export const examLoginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 100,
  keyPrefix: 'auth-exam-login',
  trustProxy: true
});

// 发送验证码限流：有短信成本、需防轰炸，相对严格；独立窗口避免连累登录。
export const sendCodeRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 10,
  keyPrefix: 'auth-sendcode',
  trustProxy: true
});

// 注册限流：独立窗口。
export const registerRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 20,
  keyPrefix: 'auth-register',
  trustProxy: true
});

export const generalRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 100,
  keyPrefix: 'general',
  trustProxy: true
});

export const apiRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 60,
  keyPrefix: 'api',
  trustProxy: true
});

export const strictRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 10,
  keyPrefix: 'strict',
  trustProxy: true
});

// ============================================================
// 赛事报名模块限频（spec 6.2 / 6.5）
// ============================================================

// 赛事报名通用窗口：200 r/15 min per IP
export const eventApiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  maxRequests: 200,
  keyPrefix: 'event-api',
  trustProxy: true
});

// 创建参赛单位：5 r/h per IP
export const eventTeamCreateRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  maxRequests: 5,
  keyPrefix: 'event-team-create',
  trustProxy: true
});

// 领队重置 ID：3 r/h per IP
export const eventResetCodeRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  maxRequests: 3,
  keyPrefix: 'event-reset-code',
  trustProxy: true
});
