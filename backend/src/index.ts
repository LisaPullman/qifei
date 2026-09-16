import { startServer } from './app';
import { ensureDefaultAdmin } from './services/adminBootstrap';
import { startExportWorker } from './scripts/exportWorker';

const bootstrap = async () => {
  await ensureDefaultAdmin();
  // 赛事报名异步导出 worker：与 API 同进程消费 Redis 队列（单机部署）
  startExportWorker();
  startServer();
};

bootstrap();
