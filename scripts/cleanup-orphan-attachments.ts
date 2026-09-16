/**
 * 赛事报名附件孤儿文件清理（spec 13.4，可选维护脚本）。
 *
 * 扫描 uploads/event-attachments/ 目录，删除数据库中已无记录的物理文件。
 * 触发场景：上传成功后写库前崩溃、历史替换失败残留、手动删库未删文件。
 *
 * 用法（dry-run 预览）：
 *   cd backend && npx ts-node-dev --transpile-only src/scripts/cleanupOrphanAttachments.ts
 * 真正删除：
 *   CLEANUP=true npx ts-node-dev --transpile-only src/scripts/cleanupOrphanAttachments.ts
 */
import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const UPLOAD_DIR = path.join(process.cwd(), 'uploads', 'event-attachments');

const run = async () => {
  if (!fs.existsSync(UPLOAD_DIR)) {
    console.log('附件目录不存在，无需清理');
    return;
  }
  const dryRun = process.env.CLEANUP !== 'true';

  const attachments = await prisma.eventAttachment.findMany({ select: { storageKey: true } });
  const liveFiles = new Set(attachments.map((att) => path.basename(att.storageKey)));

  const files = await fsp.readdir(UPLOAD_DIR);
  const orphans = files.filter((file) => !liveFiles.has(file));

  console.log(`[cleanup] 数据库附件记录 ${liveFiles.size} 条，磁盘文件 ${files.length} 个，孤儿 ${orphans.length} 个`);
  if (orphans.length === 0) return;

  for (const file of orphans) {
    const filepath = path.join(UPLOAD_DIR, file);
    const stat = await fsp.stat(filepath);
    const ageHours = (Date.now() - stat.mtimeMs) / 3600_000;
    // 24 小时内的文件可能是正在进行的上传，跳过
    if (ageHours < 24) {
      console.log(`  跳过（<24h）: ${file}`);
      continue;
    }
    if (dryRun) {
      console.log(`  [dry-run] 将删除: ${file} (${(stat.size / 1024).toFixed(1)} KB)`);
    } else {
      await fsp.unlink(filepath);
      console.log(`  已删除: ${file}`);
    }
  }
  if (dryRun) {
    console.log('[cleanup] 预览完成。设置 CLEANUP=true 执行真实删除。');
  }
};

run()
  .catch((error) => {
    console.error('[cleanup] 执行失败:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
