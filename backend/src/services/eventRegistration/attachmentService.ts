import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { randomBytes } from 'crypto';

import { EventAttachmentType } from '@prisma/client';

import prisma from '../../config/prisma';
import logger from '../../utils/logger';
import { HttpError } from '../../utils/errors';
import { sha256Hex } from '../../utils/crypto';
import { writeAudit } from './auditService';

/**
 * 附件本地存储（spec 7）：
 * 容器内 uploads/event-attachments/<sha256(timestamp+originalName+nonce)>.<ext>
 * docker-compose 已挂载 ./data/uploads → /app/uploads，重启不丢。
 */
const UPLOAD_SUBDIR = 'event-attachments';
const UPLOAD_DIR = path.join(process.cwd(), 'uploads', UPLOAD_SUBDIR);

export const MAX_FILE_SIZE = 10 * 1024 * 1024;      // 10 MB/文件
export const MAX_TEAM_TOTAL = 30 * 1024 * 1024;     // 30 MB/单位

export const ALLOWED_ATTACHMENT_MIME = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'application/msword',                                                   // .doc
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
  'application/vnd.ms-excel',                                             // .xls
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',     // .xlsx
]);

const EXT_BY_MIME: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.ms-excel': 'xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
};

export const ATTACHMENT_TYPE_LABELS: Record<EventAttachmentType, string> = {
  SAFETY_COMMITMENT: '参赛安全承诺书',
  INSURANCE: '赛事保险单',
  SUMMARY: '报名信息汇总表',
  OTHER: '其他',
};

/**
 * 上传目录惰性创建——不在模块加载时执行，避免 process.cwd() 不可写时服务起不来。
 * 如果第一次上传时创建失败，会透出到 multer 中间件 / 路由中以 500 返回。
 */
let uploadDirReady: Promise<void> | null = null;
const ensureUploadDir = (): Promise<void> => {
  if (!uploadDirReady) {
    uploadDirReady = fsp.mkdir(UPLOAD_DIR, { recursive: true }).then(() => undefined);
  }
  return uploadDirReady;
};

export interface UploadAttachmentParams {
  teamId: number;
  type: EventAttachmentType;
  file: Express.Multer.File;
  ip?: string;
  ua?: string;
  actorLabel: string;
}

export const uploadAttachment = async ({
  teamId,
  type,
  file,
  ip,
  ua,
  actorLabel,
}: UploadAttachmentParams) => {
  if (!ALLOWED_ATTACHMENT_MIME.has(file.mimetype)) {
    throw new HttpError(`不支持的附件格式：${file.mimetype}。允许：PDF / JPG / PNG / DOC / DOCX / XLS / XLSX`, 400);
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new HttpError('附件大小不能超过 10MB', 400);
  }

  // 单位总容量校验（替换场景按删除旧文件后计算）
  const existing = await prisma.eventAttachment.aggregate({
    where: { teamId, type },
    _sum: { sizeBytes: true },
  });
  const sameTypeBytes = existing._sum.sizeBytes ?? 0;
  const totalBytes = await prisma.eventAttachment.aggregate({
    where: { teamId },
    _sum: { sizeBytes: true },
  });
  if ((totalBytes._sum.sizeBytes ?? 0) - sameTypeBytes + file.size > MAX_TEAM_TOTAL) {
    throw new HttpError('参赛单位附件总大小不能超过 30MB', 400);
  }

  const ext = EXT_BY_MIME[file.mimetype] || path.extname(file.originalname).slice(1).toLowerCase() || 'bin';
  const hash = sha256Hex(`${Date.now()}:${file.originalname}:${randomBytes(16).toString('hex')}`);
  const filename = `${hash}.${ext}`;
  const storageKey = `${UPLOAD_SUBDIR}/${filename}`;
  await ensureUploadDir();
  await fsp.writeFile(path.join(UPLOAD_DIR, filename), file.buffer);

  // 同类型替换：保留最新一份，旧文件删除并写审计（spec 10.7「替换」）
  const replaced = await prisma.eventAttachment.findFirst({ where: { teamId, type } });
  let attachment;
  if (replaced) {
    attachment = await prisma.eventAttachment.update({
      where: { id: replaced.id },
      data: {
        filename: file.originalname,
        storageKey,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        uploadedIp: ip ?? null,
        uploadedUa: ua ?? null,
      },
    });
    safeUnlink(replaced.storageKey);
    await writeAudit(teamId, 'ATTACHMENT_REPLACED', { actorType: 'TEAM_LEADER', actorLabel }, {
      attachmentId: replaced.id,
      type,
      oldStorageKey: replaced.storageKey,
      newStorageKey: storageKey,
    });
  } else {
    attachment = await prisma.eventAttachment.create({
      data: {
        teamId,
        type,
        filename: file.originalname,
        storageKey,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        uploadedIp: ip ?? null,
        uploadedUa: ua ?? null,
      },
    });
    await writeAudit(teamId, 'ATTACHMENT_UPLOADED', { actorType: 'TEAM_LEADER', actorLabel }, {
      attachmentId: attachment.id,
      type,
      storageKey,
      sizeBytes: file.size,
    });
  }

  return {
    id: attachment.id,
    type: attachment.type,
    filename: attachment.filename,
    url: `/uploads/${storageKey}`,
    size: attachment.sizeBytes,
    mimeType: attachment.mimeType,
  };
};

const safeUnlink = async (storageKey: string) => {
  const filename = path.basename(storageKey);
  try {
    await fsp.unlink(path.join(UPLOAD_DIR, filename));
  } catch (error: any) {
    // ENOENT 属于正常路径（重复删除 / 竞态）；其余错误记录警告，便于排插孤儿文件。
    if (error?.code !== 'ENOENT') {
      logger.warn('赛事报名附件删除失败', { storageKey, error: error?.message });
    }
  }
};

export const deleteAttachment = async (
  teamId: number,
  attachmentId: number,
  actorLabel: string
) => {
  const attachment = await prisma.eventAttachment.findFirst({ where: { id: attachmentId, teamId } });
  if (!attachment) throw new HttpError('附件不存在', 404);

  await prisma.eventAttachment.delete({ where: { id: attachmentId } });
  await safeUnlink(attachment.storageKey);
  await writeAudit(teamId, 'ATTACHMENT_DELETED', { actorType: 'TEAM_LEADER', actorLabel }, {
    attachmentId,
    type: attachment.type,
    storageKey: attachment.storageKey,
  });
};

export const getAttachmentPath = (storageKey: string): string => {
  const filename = path.basename(storageKey);
  return path.join(UPLOAD_DIR, filename);
};
