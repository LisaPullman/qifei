import logger from '../utils/logger';
import redis from '../config/redis';
import {
  EXPORT_QUEUE_KEY,
  processExportJob,
  type ExportJobPayload,
} from '../services/eventRegistration/exportService';

/**
 * 赛事报名异步导出 worker（spec 9.4）。
 * 轻量实现：轮询 Redis list `event:export:queue`，不引入 BullMQ。
 * 由 index.ts 在后端进程内启动（单机部署，避免额外容器）。
 */

const POLL_INTERVAL_MS = 2000;

let running = false;

const consumeOnce = async (): Promise<boolean> => {
  const result = (await redis.blpop(EXPORT_QUEUE_KEY, 1)) as [string, string] | null;
  if (!result) return false;
  const payload = JSON.parse(result[1]) as ExportJobPayload;
  logger.info('赛事报名导出任务开始', { jobId: payload.jobId, eventId: payload.eventId });
  await processExportJob(payload);
  return true;
};

export const startExportWorker = (): void => {
  if (running) return;
  running = true;
  logger.info('赛事报名异步导出 worker 已启动');

  const loop = async () => {
    while (running) {
      try {
        await consumeOnce();
      } catch (error) {
        logger.error('赛事报名导出 worker 异常', { error: (error as Error).message });
        await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
      }
    }
  };
  loop();
};

export const stopExportWorker = (): void => {
  running = false;
};
