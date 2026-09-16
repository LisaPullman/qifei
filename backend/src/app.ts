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

// 信任代理：Nginx 在前面。设置为 'loopback, linklocal, uniquelocal' 表示
// 仅在反向代理运行在本机或私有网络时信任 X-Forwarded-For。
// 未设置的话 req.ip 始终是连接 IP，伪造头失效——但跨服务转发会丢失真实 IP。
// 生产推荐这里按实际部署调整（如 '1' 表示信任第一跳）。
app.set('trust proxy', env.nodeEnv === 'production' ? 'loopback, linklocal, uniquelocal' : false);

app.use(helmet({
  contentSecurityPolicy: env.nodeEnv === 'production' ? undefined : false,
  hsts: env.nodeEnv === 'production' ? undefined : false,
}));

app.use(cors({
  origin: env.nodeEnv === 'production'
    ? env.corsOrigin.split(',').map(origin => origin.trim())
    // 本地开发：同时放行 localhost 与 127.0.0.1（浏览器视为不同 Origin）
    : ['http://localhost:5173', 'http://localhost:8080', 'http://localhost:3000',
       'http://127.0.0.1:5173', 'http://127.0.0.1:8080', 'http://127.0.0.1:3000'],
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
// 赛事报名模块的附件（可能含 PII）不走静态服务——只能走 /event-registration/.../download 鉴权后下载。
app.use('/uploads', (req, res, next) => {
  if (req.path.startsWith('/event-attachments/')) {
    return res.status(403).json({ success: false, error: { message: '该资源需鉴权后下载' } });
  }
  next();
});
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
