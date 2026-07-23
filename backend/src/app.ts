import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { randomUUID } from 'crypto';

import env from './config/env';
import { checkDatabaseConnection } from './config/prisma';
import redis from './config/redis';
import { errorHandler } from './middlewares/errorHandler';
import { requestLogger } from './middlewares/requestLogger';
import apiRoutes from './routes';

const app = express();

app.use(helmet({
  contentSecurityPolicy: env.nodeEnv === 'production' ? undefined : false,
  hsts: env.nodeEnv === 'production' ? undefined : false,
}));

app.use(cors({
  origin: env.nodeEnv === 'production'
    ? env.corsOrigin.split(',').map(origin => origin.trim())
    : ['http://localhost:5173', 'http://localhost:8080', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
}));

// Request ID middleware
app.use((req, res, next) => {
  req.id = req.headers['x-request-id'] as string || randomUUID();
  res.setHeader('X-Request-ID', req.id);
  next();
});

app.use(express.json({ limit: '2mb' }));
// 静态上传目录：SVG 可能内嵌脚本，强制作为附件下载并加 nosniff，避免存储型 XSS；
// 路径解析以 process.cwd() 为基准（Docker 内为 /app，与上传目录一致）。
app.use('/uploads', express.static('uploads', {
  setHeaders: (res, filePath) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (filePath.toLowerCase().endsWith('.svg')) {
      res.setHeader('Content-Disposition', 'attachment');
    }
  },
}));
app.use(requestLogger);

// Enhanced health check endpoint
app.get('/health', async (_req, res) => {
  const checks = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      database: 'unknown',
      redis: 'unknown',
    },
  } as any;

  // Check database
  try {
    checks.services.database = await checkDatabaseConnection() ? 'healthy' : 'unhealthy';
  } catch {
    checks.services.database = 'unhealthy';
  }

  // Check Redis
  try {
    await redis.ping();
    checks.services.redis = 'healthy';
  } catch {
    checks.services.redis = 'unhealthy';
  }

  // Determine overall health
  const allHealthy = Object.values(checks.services).every(status => status === 'healthy');
  checks.status = allHealthy ? 'healthy' : 'degraded';

  const statusCode = allHealthy ? 200 : 503;
  res.status(statusCode).json(checks);
});

// Readiness probe (for Kubernetes/container orchestration)
app.get('/ready', async (_req, res) => {
  const dbHealthy = await checkDatabaseConnection();

  try {
    await redis.ping();
  } catch {
    return res.status(503).json({ ready: false, reason: 'Redis not ready' });
  }

  if (!dbHealthy) {
    return res.status(503).json({ ready: false, reason: 'Database not ready' });
  }

  res.json({ ready: true });
});

// Liveness probe
app.get('/live', (_req, res) => {
  res.json({ alive: true });
});

// Root route — useful when someone hits the API host directly
app.get('/', (_req, res) => {
  res.json({
    name: '起飞航空航天培训平台 API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      ready: '/ready',
      live: '/live',
      api: '/api/v1',
      docs: '/api-docs'
    }
  });
});

app.use('/api/v1', apiRoutes);

app.use(errorHandler);

export const startServer = () => {
  const server = app.listen(env.port, () => {
    console.log(`API server running on port ${env.port}`);
    console.log(`Environment: ${env.nodeEnv}`);
  });

  // Graceful shutdown
  const gracefulShutdown = (signal: string) => {
    console.log(`${signal} received. Closing server gracefully...`);
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });

    // Force close after 10 seconds
    setTimeout(() => {
      console.error('Forced server shutdown');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
};

export default app;
