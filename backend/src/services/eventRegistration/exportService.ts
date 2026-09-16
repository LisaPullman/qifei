import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

import ExcelJS from 'exceljs';
import { EventTeamStatus } from '@prisma/client';

import prisma from '../../config/prisma';
import redis from '../../config/redis';
import { HttpError } from '../../utils/errors';
import logger from '../../utils/logger';
import { writeAudit } from './auditService';
import { decryptIdNumber } from './encryption';

/**
 * Excel 导入模板 + 后台导出（spec 9）。
 * 异步导出：Redis list `event:export:queue` + result hash `event:export:result:<jobId>`。
 */

const EXPORT_SUBDIR = 'event-exports';
const EXPORT_DIR = path.join(process.cwd(), 'uploads', EXPORT_SUBDIR);
export const EXPORT_QUEUE_KEY = 'event:export:queue';
export const EXPORT_RESULT_KEY_PREFIX = 'event:export:result:';

export const SYNC_EXPORT_MAX_ROWS = 500;

/**
 * 惰性创建导出目录——避免模块加载时 process.cwd() 不可写服务起不来。
 */
let exportDirReady: Promise<void> | null = null;
const ensureExportDir = (): Promise<void> => {
  if (!exportDirReady) {
    exportDirReady = fsp.mkdir(EXPORT_DIR, { recursive: true }).then(() => undefined);
  }
  return exportDirReady;
};

export const IMPORT_TEMPLATE_HEADERS = [
  '姓名*',
  '学员ID号',
  '身份证号*',
  '联系电话',
  '组别*',
  '科目1*',
  '科目2',
  '科目3',
  '教官姓名*',
  '教官ID号',
] as const;

/** 生成学员批量导入模板（首行表头 + 第二行示例 + 组别/科目下拉） */
export const buildImportTemplate = async (eventId: number): Promise<Buffer> => {
  const [ageGroups, subjects] = await Promise.all([
    prisma.eventAgeGroup.findMany({ where: { eventId }, orderBy: { sortOrder: 'asc' } }),
    prisma.eventSubject.findMany({ where: { eventId }, orderBy: { sortOrder: 'asc' } }),
  ]);

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('学员导入');

  // 表头（红色星号 = 必填）
  sheet.columns = IMPORT_TEMPLATE_HEADERS.map((header) => ({ header, width: 22 }));
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A5F' } };
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  });

  // 示例数据行
  sheet.addRow([
    '张三',
    'STU-0001',
    '110101201501011234',
    '13800000000',
    ageGroups[4]?.name ?? '小学男子甲组',
    subjects[0]?.name ?? '',
    subjects[11]?.name ?? '',
    '',
    '李四',
    'INS-0001',
  ]);
  sheet.getRow(2).font = { color: { argb: 'FF888888' }, italic: true };

  // 下拉字典放到隐藏 sheet，避免公式 255 字符限制
  const dictSheet = workbook.addWorksheet('字典', { state: 'hidden' });
  ageGroups.forEach((group, index) => dictSheet.getCell(`A${index + 1}`).value = group.name);
  subjects.forEach((subject, index) => dictSheet.getCell(`B${index + 1}`).value = subject.name);

  // 下拉覆盖第 2~201 行：E=组别，F/G/H=科目
  const maxRow = 201;
  for (let row = 2; row <= maxRow; row++) {
    sheet.getCell(`E${row}`).dataValidation = {
      type: 'list',
      allowBlank: true,
      formulae: [`字典!$A$1:$A$${Math.max(ageGroups.length, 1)}`],
      showErrorMessage: true,
      errorTitle: '无效组别',
      error: '请从下拉列表中选择组别',
    };
    for (const column of ['F', 'G', 'H']) {
      sheet.getCell(`${column}${row}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`字典!$B$1:$B$${Math.max(subjects.length, 1)}`],
        showErrorMessage: true,
        errorTitle: '无效科目',
        error: '请从下拉列表中选择科目',
      };
    }
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
};

// ---------------------------------------------------------------------------
// 后台导出
// ---------------------------------------------------------------------------

interface ExportRowData {
  teamCode: string;
  fullName: string;
  leaderName: string;
  leaderPhone: string;
  memberName: string;
  memberIdNumber: string;
  memberPhone: string;
  ageGroupName: string;
  subjectNames: string;
  instructorName: string;
  instructorIdNumber: string;
  status: EventTeamStatus;
  submittedAt: Date | null;
  reviewedAt: Date | null;
}

const EXPORT_HEADERS = [
  '参赛单位ID',
  '单位全称',
  '领队',
  '领队手机',
  '学员姓名',
  '学员身份证',
  '联系电话',
  '组别',
  '科目',
  '教官姓名',
  '教官身份证',
  '状态',
  '提交时间',
  '审核时间',
] as const;

const TEAM_STATUS_LABELS: Record<EventTeamStatus, string> = {
  DRAFT: '草稿',
  SUBMITTED: '待审核',
  APPROVED: '审核通过',
  REJECTED: '已驳回',
};

const formatDateTime = (date: Date | null) =>
  date ? new Date(date).toISOString().replace('T', ' ').slice(0, 19) : '';

/**
 * 导出场景下的解密容错：单条身份证密文损坏不应让全平台导出失败。
 * 返回解密结果或占位 `***损坏***`；同时记录警告便于后期补查。
 */
const safeDecrypt = (encrypted: string, ctx: string): string => {
  try {
    return decryptIdNumber(encrypted);
  } catch (error) {
    logger.error('赛事报名导出解密身份证失败', {
      ctx,
      error: (error as Error).message,
    });
    return '***密文损坏***';
  }
};

export const loadExportRows = async (
  eventId: number,
  status?: EventTeamStatus
): Promise<ExportRowData[]> => {
  const teams = await prisma.eventTeam.findMany({
    where: { eventId, ...(status ? { status } : {}) },
    include: {
      members: {
        include: {
          ageGroup: true,
          subjects: { include: { subject: true } },
          instructor: true,
        },
        orderBy: { sortOrder: 'asc' },
      },
    },
    orderBy: { teamCode: 'asc' },
  });

  const rows: ExportRowData[] = [];
  for (const team of teams) {
    if (team.members.length === 0) {
      rows.push({
        teamCode: team.teamCode,
        fullName: team.fullName,
        leaderName: team.leaderName,
        leaderPhone: team.leaderPhone,
        memberName: '',
        memberIdNumber: '',
        memberPhone: '',
        ageGroupName: '',
        subjectNames: '',
        instructorName: '',
        instructorIdNumber: '',
        status: team.status,
        submittedAt: team.submittedAt,
        reviewedAt: team.reviewedAt,
      });
      continue;
    }
    for (const member of team.members) {
      rows.push({
        teamCode: team.teamCode,
        fullName: team.fullName,
        leaderName: team.leaderName,
        leaderPhone: team.leaderPhone,
        memberName: member.name,
        // 后台有权限查看完整身份证（spec 9.3）。
        // 单条密文损坏不能拖垮整个导出（“一个环坏全环丢”）；填占位 + 记录警告。
        memberIdNumber: member.idNumberEncrypted
          ? safeDecrypt(member.idNumberEncrypted, `team=${team.id} member=${member.id}`)
          : '',
        memberPhone: member.phone ?? '',
        ageGroupName: member.ageGroup.name,
        subjectNames: member.subjects.map((ms) => ms.subject.name).join('，'),
        instructorName: member.instructor?.name ?? '',
        instructorIdNumber: member.instructor?.idNumberEncrypted
          ? safeDecrypt(
              member.instructor.idNumberEncrypted,
              `team=${team.id} instructor=${member.instructor.id}`
            )
          : '',
        status: team.status,
        submittedAt: team.submittedAt,
        reviewedAt: team.reviewedAt,
      });
    }
  }
  return rows;
};

export const buildExportWorkbook = async (rows: ExportRowData[]): Promise<Buffer> => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('报名导出');
  sheet.columns = EXPORT_HEADERS.map((header) => ({ header, width: 22 }));
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A5F' } };
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  });

  for (const row of rows) {
    sheet.addRow([
      row.teamCode,
      row.fullName,
      row.leaderName,
      row.leaderPhone,
      row.memberName,
      row.memberIdNumber,
      row.memberPhone,
      row.ageGroupName,
      row.subjectNames,
      row.instructorName,
      row.instructorIdNumber,
      TEAM_STATUS_LABELS[row.status],
      formatDateTime(row.submittedAt),
      formatDateTime(row.reviewedAt),
    ]);
  }
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
};

export interface ExportJobPayload {
  jobId: string;
  eventId: number;
  status?: EventTeamStatus;
  requestedBy: number;
  requesterName: string;
  requestedAt: string;
}

export interface ExportJobResult {
  status: 'PENDING' | 'DONE' | 'FAILED';
  url?: string;
  rowCount?: number;
  generatedAt?: string;
  error?: string;
}

/** ≤500 行同步返回 buffer；>500 行创建异步任务 */
export const createExport = async (params: {
  eventId: number;
  status?: EventTeamStatus;
  admin: { id: number; name: string };
}): Promise<{ mode: 'sync'; buffer: Buffer; rowCount: number } | { mode: 'async'; jobId: string }> => {
  const rows = await loadExportRows(params.eventId, params.status);

  // writeAudit 内部 try/catch 不会抛，外面不需要 .catch。
  await writeAudit(0, 'EXPORT_REQUESTED', { actorType: 'ADMIN', actorLabel: params.admin.name }, {
    eventId: params.eventId,
    status: params.status ?? 'ALL',
    rowCount: rows.length,
    mode: rows.length > SYNC_EXPORT_MAX_ROWS ? 'async' : 'sync',
  });

  if (rows.length <= SYNC_EXPORT_MAX_ROWS) {
    const buffer = await buildExportWorkbook(rows);
    return { mode: 'sync', buffer, rowCount: rows.length };
  }

  const jobId = randomUUID();
  const payload: ExportJobPayload = {
    jobId,
    eventId: params.eventId,
    status: params.status,
    requestedBy: params.admin.id,
    requesterName: params.admin.name,
    requestedAt: new Date().toISOString(),
  };
  await redis.set(`${EXPORT_RESULT_KEY_PREFIX}${jobId}`, JSON.stringify({ status: 'PENDING' } as ExportJobResult), 'EX', 3600);
  await redis.rpush(EXPORT_QUEUE_KEY, JSON.stringify(payload));
  return { mode: 'async', jobId };
};

/** 异步任务执行（由 exportWorker 消费调用） */
export const processExportJob = async (payload: ExportJobPayload): Promise<void> => {
  const resultKey = `${EXPORT_RESULT_KEY_PREFIX}${payload.jobId}`;
  try {
    const rows = await loadExportRows(payload.eventId, payload.status);
    const buffer = await buildExportWorkbook(rows);
    await ensureExportDir();
    const filePath = path.join(EXPORT_DIR, `${payload.jobId}.xlsx`);
    await fsp.writeFile(filePath, buffer);
    const result: ExportJobResult = {
      status: 'DONE',
      url: `/uploads/${EXPORT_SUBDIR}/${payload.jobId}.xlsx`,
      rowCount: rows.length,
      generatedAt: new Date().toISOString(),
    };
    await redis.set(resultKey, JSON.stringify(result), 'EX', 86400);
    await writeAudit(0, 'EXPORT_REQUESTED', { actorType: 'ADMIN', actorLabel: payload.requesterName }, {
      action: 'COMPLETED',
      eventId: payload.eventId,
      status: payload.status ?? 'ALL',
      jobId: payload.jobId,
      rowCount: rows.length,
    });
    logger.info('赛事报名异步导出完成', { jobId: payload.jobId, rowCount: rows.length });
  } catch (error) {
    const result: ExportJobResult = { status: 'FAILED', error: (error as Error).message };
    await redis.set(resultKey, JSON.stringify(result), 'EX', 3600);
    await writeAudit(0, 'EXPORT_REQUESTED', { actorType: 'ADMIN', actorLabel: payload.requesterName }, {
      action: 'FAILED',
      eventId: payload.eventId,
      status: payload.status ?? 'ALL',
      jobId: payload.jobId,
      error: (error as Error).message,
    });
    logger.error('赛事报名异步导出失败', { jobId: payload.jobId, error: (error as Error).message });
  }
};

export const getExportJobResult = async (jobId: string): Promise<ExportJobResult> => {
  if (!/^[0-9a-f-]{10,64}$/i.test(jobId)) throw new HttpError('非法的任务 ID', 400);
  const raw = await redis.get(`${EXPORT_RESULT_KEY_PREFIX}${jobId}`);
  if (!raw) throw new HttpError('导出任务不存在或已过期', 404);
  return JSON.parse(raw);
};
