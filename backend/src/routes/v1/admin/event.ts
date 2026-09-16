import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { EventTeamStatus, Prisma } from '@prisma/client';

import prisma from '../../../config/prisma';
import { asyncHandler } from '../../../utils/asyncHandler';
import { HttpError } from '../../../utils/errors';
import { success, created, paginated } from '../../../utils/response';
import { validate } from '../../../middlewares/validate';
import {
  createEventCompetitionSchema,
  updateEventCompetitionSchema,
  rejectTeamSchema,
  adminResetCodeSchema,
  listTeamsQuerySchema,
  exportQuerySchema,
} from '../../../validators/eventValidators';
import { approveTeam, rejectTeam, adminResetTeamCode, toTeamAdminView } from '../../../services/eventRegistration/reviewService';
import { createExport, getExportJobResult } from '../../../services/eventRegistration/exportService';
import { getAttachmentPath } from '../../../services/eventRegistration/attachmentService';
import { invalidateEventCaches } from '../../../services/eventRegistration/teamService';
import { AGE_GROUP_SEEDS, SUBJECT_SEEDS } from './eventDictionary';

/**
 * 后台赛事管理路由（spec 5.2 / 11）。
 * 挂载在 /admin 下，继承 admin.ts 顶部的 requireAuth + requireAdmin。
 */
const router = Router();

const adminActor = (req: any) => ({ id: req.user!.id, name: req.user!.name || `管理员#${req.user!.id}` });

// ---------------------------------------------------------------------------
// 赛事配置
// ---------------------------------------------------------------------------

const COMPETITION_INCLUDE = {
  ageGroups: { orderBy: { sortOrder: 'asc' as const } },
  subjects: { orderBy: { sortOrder: 'asc' as const } },
  _count: { select: { teams: true } },
};

/** GET /admin/event/competitions — 列出所有赛事 */
router.get(
  '/competitions',
  asyncHandler(async (_req, res) => {
    const competitions = await prisma.eventCompetition.findMany({
      include: COMPETITION_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
    success(res, competitions);
  })
);

/** POST /admin/event/competitions — 创建赛事（自动初始化 12 组别 + 12 科目） */
router.post(
  '/competitions',
  validate(createEventCompetitionSchema),
  asyncHandler(async (req, res) => {
    const { title, year, description, startDate, endDate, eventDate, location, status } = req.body;
    if (endDate <= startDate) throw new HttpError('报名截止时间必须晚于开始时间', 400);

    const competition = await prisma.eventCompetition.create({
      data: {
        title,
        year,
        description: description || null,
        startDate,
        endDate,
        eventDate,
        location,
        status,
        ageGroups: { create: AGE_GROUP_SEEDS },
        subjects: { create: SUBJECT_SEEDS },
      },
      include: COMPETITION_INCLUDE,
    });
    // 新赛事会影响前台 event-meta/dictionaries 的返回结果，强制失效缓存。
    await invalidateEventCaches();
    created(res, competition, '赛事已创建');
  })
);

/** PATCH /admin/event/competitions/:id — 修改赛事状态/时间 */
router.patch(
  '/competitions/:id',
  validate(updateEventCompetitionSchema),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const existing = await prisma.eventCompetition.findUnique({ where: { id } });
    if (!existing) throw new HttpError('赛事不存在', 404);

    const { title, description, startDate, endDate, eventDate, location, status } = req.body;
    const nextStart = startDate ?? existing.startDate;
    const nextEnd = endDate ?? existing.endDate;
    if (nextEnd <= nextStart) throw new HttpError('报名截止时间必须晚于开始时间', 400);

    const updated = await prisma.eventCompetition.update({
      where: { id },
      data: {
        ...(title !== undefined ? { title } : {}),
        ...(description !== undefined ? { description: description || null } : {}),
        ...(startDate !== undefined ? { startDate } : {}),
        ...(endDate !== undefined ? { endDate } : {}),
        ...(eventDate !== undefined ? { eventDate } : {}),
        ...(location !== undefined ? { location } : {}),
        ...(status !== undefined ? { status } : {}),
      },
      include: COMPETITION_INCLUDE,
    });
    // 任何会影响前台展示的变更都要失效缓存——OPEN 变为 CLOSED/ARCHIVED 尤其重要。
    await invalidateEventCaches();
    success(res, updated, '赛事已更新');
  })
);

/** DELETE /admin/event/competitions/:id — 删除（仅 DRAFT 且无报名） */
router.delete(
  '/competitions/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const existing = await prisma.eventCompetition.findUnique({
      where: { id },
      include: { _count: { select: { teams: true } } },
    });
    if (!existing) throw new HttpError('赛事不存在', 404);
    if (existing.status !== 'DRAFT') throw new HttpError('仅草稿状态的赛事可删除', 409);
    if (existing._count.teams > 0) throw new HttpError('该赛事已有参赛单位报名，不可删除', 409);

    await prisma.eventCompetition.delete({ where: { id } });
    await invalidateEventCaches();
    success(res, { deleted: true }, '赛事已删除');
  })
);

// ---------------------------------------------------------------------------
// 参赛单位检索 / 详情 / 审核
// ---------------------------------------------------------------------------

/** GET /admin/event/teams — 检索参赛单位 */
router.get(
  '/teams',
  validate(listTeamsQuerySchema, 'query'),
  asyncHandler(async (req, res) => {
    const { eventId, status, keyword, ageGroupId, subjectId, page, pageSize } =
      (req as any).validatedQuery ?? req.query;

    // keyword 模糊匹配：单位 ID / 单位名称 / 学员姓名 / 学员 ID / 教官姓名 / 教官 ID
    const keywordFilters: Prisma.EventTeamWhereInput[] = [];
    if (keyword) {
      keywordFilters.push(
        { teamCode: { contains: keyword } },
        { fullName: { contains: keyword } },
        { shortName: { contains: keyword } },
        { leaderName: { contains: keyword } },
        { leaderPhone: { contains: keyword } },
        { members: { some: { OR: [{ name: { contains: keyword } }, { studentNo: { contains: keyword } }] } } },
        { instructors: { some: { OR: [{ name: { contains: keyword } }, { instructorNo: { contains: keyword } }] } } }
      );
    }

    const memberFilter: Prisma.EventTeamMemberWhereInput = {
      ...(ageGroupId ? { ageGroupId } : {}),
      ...(subjectId ? { subjects: { some: { subjectId } } } : {}),
    };

    const where: Prisma.EventTeamWhereInput = {
      ...(eventId ? { eventId } : {}),
      ...(status ? { status } : {}),
      ...(keyword ? { OR: keywordFilters } : {}),
      ...((ageGroupId || subjectId) ? { members: { some: memberFilter } } : {}),
    };

    const [total, teams] = await Promise.all([
      prisma.eventTeam.count({ where }),
      prisma.eventTeam.findMany({
        where,
        include: {
          event: { select: { id: true, title: true } },
          _count: { select: { members: true, attachments: true } },
        },
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    paginated(res, {
      items: teams,
      meta: { page, limit: pageSize, total, totalPages: Math.ceil(total / pageSize) },
    });
  })
);

const TEAM_DETAIL_INCLUDE = {
  event: { select: { id: true, title: true, status: true } },
  members: {
    include: {
      ageGroup: { select: { id: true, name: true, segment: true } },
      instructor: { select: { id: true, name: true, instructorNo: true, idNumberEncrypted: true } },
      subjects: { include: { subject: true } },
    },
    orderBy: { sortOrder: 'asc' as const },
  },
  instructors: true,
  attachments: { orderBy: { createdAt: 'desc' as const } },
  auditLogs: { orderBy: { createdAt: 'desc' as const }, take: 50 },
};

/** GET /admin/event/teams/:id — 单位详情（含完整身份证） */
router.get(
  '/teams/:id',
  asyncHandler(async (req, res) => {
    const team = await prisma.eventTeam.findUnique({
      where: { id: Number(req.params.id) },
      include: TEAM_DETAIL_INCLUDE,
    });
    if (!team) throw new HttpError('参赛单位不存在', 404);
    success(res, toTeamAdminView(team));
  })
);

/** POST /admin/event/teams/:id/approve — 审核通过 */
router.post(
  '/teams/:id/approve',
  asyncHandler(async (req, res) => {
    const team = await approveTeam(Number(req.params.id), adminActor(req));
    success(res, { status: team.status }, '已审核通过');
  })
);

/** POST /admin/event/teams/:id/reject — 驳回（必填备注） */
router.post(
  '/teams/:id/reject',
  validate(rejectTeamSchema),
  asyncHandler(async (req, res) => {
    const team = await rejectTeam(Number(req.params.id), req.body.note, adminActor(req));
    success(res, { status: team.status }, '已驳回');
  })
);

/** POST /admin/event/teams/:id/reset-code — 管理员重置 ID */
router.post(
  '/teams/:id/reset-code',
  validate(adminResetCodeSchema),
  asyncHandler(async (req, res) => {
    const result = await adminResetTeamCode(Number(req.params.id), req.body.newCode, adminActor(req));
    success(res, result, '参赛单位 ID 已重置');
  })
);

/** GET /admin/event/teams/:id/audit — 审计日志 */
router.get(
  '/teams/:id/audit',
  asyncHandler(async (req, res) => {
    const logs = await prisma.eventAuditLog.findMany({
      where: { teamId: Number(req.params.id) },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    success(res, logs);
  })
);

/** GET /admin/event/teams/:id/attachments/:attId/download — 下载附件（真实文件名） */
router.get(
  '/teams/:id/attachments/:attId/download',
  asyncHandler(async (req, res) => {
    const attachment = await prisma.eventAttachment.findFirst({
      where: { id: Number(req.params.attId), teamId: Number(req.params.id) },
    });
    if (!attachment) throw new HttpError('附件不存在', 404);

    const filePath = getAttachmentPath(attachment.storageKey);
    if (!fs.existsSync(filePath)) throw new HttpError('附件文件已丢失', 404);
    res.setHeader('Content-Type', attachment.mimeType);
    // RFC 5987：中文文件名同时用 filename* 编码
    const encodedName = encodeURIComponent(attachment.filename);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodedName}"; filename*=UTF-8''${encodedName}`
    );
    fs.createReadStream(filePath).pipe(res);
  })
);

// ---------------------------------------------------------------------------
// 按组别/科目统计视图（spec 11.4）
// ---------------------------------------------------------------------------

/** GET /admin/event/by-group?eventId=1 — 组别 → 科目 → 人员 树状统计 */
router.get(
  '/by-group',
  asyncHandler(async (req, res) => {
    const eventId = Number(req.query.eventId);
    if (!eventId) throw new HttpError('缺少 eventId', 400);

    const [ageGroups, subjects, members] = await Promise.all([
      prisma.eventAgeGroup.findMany({ where: { eventId }, orderBy: { sortOrder: 'asc' } }),
      prisma.eventSubject.findMany({ where: { eventId }, orderBy: { sortOrder: 'asc' } }),
      prisma.eventTeamMember.findMany({
        where: { team: { eventId } },
        include: {
          team: { select: { fullName: true, teamCode: true, status: true } },
          subjects: { include: { subject: true } },
        },
        orderBy: [{ team: { fullName: 'asc' } }, { sortOrder: 'asc' }],
      }),
    ]);

    const tree = ageGroups.map((group) => {
      const groupMembers = members.filter((m) => m.ageGroupId === group.id);
      const subjectNodes = subjects
        .map((subject) => {
          const subjectMembers = groupMembers.filter((m) =>
            m.subjects.some((ms) => ms.subjectId === subject.id)
          );
          return {
            subjectId: subject.id,
            name: subject.name,
            count: subjectMembers.length,
            members: subjectMembers.map((m) => ({
              memberId: m.id,
              name: m.name,
              teamName: m.team.fullName,
              teamCode: m.team.teamCode,
              teamStatus: m.team.status,
            })),
          };
        })
        .filter((node) => node.count > 0);
      return {
        ageGroupId: group.id,
        name: group.name,
        segment: group.segment,
        count: groupMembers.length,
        subjects: subjectNodes,
      };
    });

    success(res, tree);
  })
);

// ---------------------------------------------------------------------------
// 审计日志（全局）
// ---------------------------------------------------------------------------

/** GET /admin/event/audit?teamId=&action=&page= — 全局审计检索 */
router.get(
  '/audit',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 20));
    const where: Prisma.EventAuditLogWhereInput = {
      ...(req.query.teamId ? { teamId: Number(req.query.teamId) } : {}),
      ...(req.query.action ? { action: String(req.query.action) as any } : {}),
    };
    const [total, logs] = await Promise.all([
      prisma.eventAuditLog.count({ where }),
      prisma.eventAuditLog.findMany({
        where,
        include: { team: { select: { teamCode: true, fullName: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);
    paginated(res, {
      items: logs,
      meta: { page, limit: pageSize, total, totalPages: Math.ceil(total / pageSize) },
    });
  })
);

// ---------------------------------------------------------------------------
// Excel 导出
// ---------------------------------------------------------------------------

/** GET /admin/event/export?eventId=1&status= — 同步（≤500 行）或创建异步任务 */
router.get(
  '/export',
  validate(exportQuerySchema, 'query'),
  asyncHandler(async (req, res) => {
    const result = await createExport({
      eventId: ((req as any).validatedQuery ?? req.query).eventId,
      status: ((req as any).validatedQuery ?? req.query).status,
      admin: adminActor(req),
    });
    if (result.mode === 'sync') {
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader('Content-Disposition', `attachment; filename="event-registration-export.xlsx"`);
      res.send(result.buffer);
    } else {
      success(res, { mode: 'async', jobId: result.jobId }, '数据量较大，已创建异步导出任务');
    }
  })
);

/** GET /admin/event/export/:jobId — 轮询导出任务状态 */
router.get(
  '/export/:jobId',
  asyncHandler(async (req, res) => {
    const result = await getExportJobResult(String(req.params.jobId));
    success(res, result);
  })
);

export default router;
