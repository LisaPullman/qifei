import { PrismaClient } from '@prisma/client';

import env from './env';
import logger from '../utils/logger';

const prisma = new PrismaClient({
  log: env.nodeEnv === 'development'
    ? ['query', 'error', 'warn']
    : ['error'],
  datasources: {
    db: {
      url: env.databaseUrl,
    },
  },
  // 交互式事务默认 5s 超时；连接建立较慢的环境（本地 Docker 端口转发、
  // 跨可用区 VPS）下首条查询可能尚未发出就超时。统一放宽到 30s。
  transactionOptions: {
    timeout: 30_000,
    maxWait: 10_000,
  },
});

// Prisma 5 已弃用 $use 中间件，查询日志改由 PrismaClient 的 log 选项输出
// （上方 log: ['query', 'error', 'warn']），不再额外挂载 $use。

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

// Health check for database connection
export const checkDatabaseConnection = async (): Promise<boolean> => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    logger.error('Database connection failed', error);
    return false;
  }
};

// Transaction helper with retry logic
export const withRetry = async <T>(
  operation: () => Promise<T>,
  maxRetries = 3,
  delayMs = 1000
): Promise<T> => {
  let lastError: Error;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;

      // Don't retry on certain errors
      if (
        error instanceof Error &&
        (error.message.includes('Unique constraint') ||
          error.message.includes('Foreign key constraint') ||
          error.message.includes('Record not found'))
      ) {
        throw error;
      }

      if (attempt < maxRetries) {
        const delay = delayMs * attempt;
        logger.warn(`Retry attempt ${attempt}/${maxRetries} after ${delay}ms`, {
          error: lastError.message,
        });
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError!;
};

export default prisma;
