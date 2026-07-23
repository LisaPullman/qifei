import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

import { requireAuth } from '../../middlewares/auth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';
import logger from '../../utils/logger';

const router = Router();

// 学员头像统一存放在 backend 容器内的 uploads/student-photos/
// docker-compose 已挂载 ./data/uploads → /app/uploads，所以文件
// 实际落在宿主机 ./data/uploads/student-photos/，重启容器不丢。
const UPLOAD_SUBDIR = 'student-photos';
const UPLOAD_DIR = path.join(process.cwd(), 'uploads', UPLOAD_SUBDIR);
const PUBLIC_URL_PREFIX = `/uploads/${UPLOAD_SUBDIR}`;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/bmp',
  'image/svg+xml',
]);

const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/bmp': 'bmp',
  'image/svg+xml': 'svg',
};

// 启动时确保目录存在
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = EXT_BY_MIME[file.mimetype] || path.extname(file.originalname).slice(1).toLowerCase() || 'bin';
    const timestamp = Date.now();
    const random = Math.random().toString(36).slice(2, 12);
    cb(null, `${timestamp}-${random}.${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(new HttpError(`不支持的图片格式：${file.mimetype}。允许的格式：jpg / jpeg / png / gif / webp / bmp / svg`, 400));
    }
    cb(null, true);
  },
});

router.use(requireAuth, requireAdmin);

/**
 * POST /api/v1/upload/student-photo
 * multipart/form-data，字段名 `photo`
 * 返回 { url, filename, size, mimeType }
 */
router.post(
  '/student-photo',
  upload.single('photo'),
  asyncHandler(async (req, res) => {
    const file = req.file;
    if (!file) {
      throw new HttpError('未收到文件（字段名应为 photo）', 400);
    }
    const url = `${PUBLIC_URL_PREFIX}/${file.filename}`;
    logger.info('Student photo uploaded', {
      filename: file.filename,
      size: file.size,
      mimeType: file.mimetype,
      uploadedBy: (req as any).user?.id,
    });
    res.status(201).json({
      success: true,
      data: {
        url,
        filename: file.filename,
        size: file.size,
        mimeType: file.mimetype,
      },
    });
  }),
);

/**
 * DELETE /api/v1/upload/student-photo
 * body: { url: string } — 形如 /uploads/student-photos/xxx.jpg
 * 用于编辑时清理孤儿头像文件（不在主链路里，但保留接口方便后续清理）
 */
router.delete(
  '/student-photo',
  asyncHandler(async (req, res) => {
    const url = String(req.body?.url || '');
    if (!url.startsWith(`${PUBLIC_URL_PREFIX}/`)) {
      throw new HttpError('非法的文件 URL', 400);
    }
    const filename = url.slice(PUBLIC_URL_PREFIX.length + 1);
    if (filename.includes('..') || filename.includes('/')) {
      throw new HttpError('非法的文件路径', 400);
    }
    const filepath = path.join(UPLOAD_DIR, filename);
    try {
      await fs.promises.unlink(filepath);
    } catch (err: any) {
      if (err?.code !== 'ENOENT') throw err;
    }
    res.json({ success: true });
  }),
);

export default router;
