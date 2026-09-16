import { Router } from 'express';
import fs from 'fs';
import multer from 'multer';

import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';
import { success, created } from '../../utils/response';
import { validate } from '../../middlewares/validate';
import { eventTeamAuth, assertEventTeamVersion } from '../../middlewares/eventAuth';
import {
  eventApiRateLimit,
  eventTeamCreateRateLimit,
  eventResetCodeRateLimit,
} from '../../middlewares/rateLimit';
import {
  createTeamSchema,
  updateTeamSchema,
  upsertMemberSchema,
  updateMemberSchema,
  createInstructorSchema,
  submitSchema,
  resetCodeByLeaderSchema,
  batchImportSchema,
} from '../../validators/eventValidators';
import {
  getOpenEventMeta,
  getEventDictionaries,
  createTeam,
  getTeamByCode,
  toTeamPublicView,
  updateTeam,
  resetTeamCodeByLeader,
  assertTeamEditable,
} from '../../services/eventRegistration/teamService';
import {
  createMember,
  updateMember,
  deleteMember,
  batchImportMembers,
} from '../../services/eventRegistration/memberService';
import {
  createInstructor,
  lookupInstructors,
} from '../../services/eventRegistration/instructorService';
import {
  uploadAttachment,
  deleteAttachment,
  getAttachmentPath,
  MAX_FILE_SIZE,
} from '../../services/eventRegistration/attachmentService';
import { submitTeam } from '../../services/eventRegistration/submissionService';
import { buildImportTemplate } from '../../services/eventRegistration/exportService';

const router = Router();

// 模块级限频：200 r/15 min per IP（spec 6.2）
router.use(eventApiRateLimit);

const getClientIp = (req: any): string => {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length) return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
};

// 附件上传（内存暂存，校验后写盘；10MB 限制在 multer 层先挡一道）
const attachmentUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
});

// ---------------------------------------------------------------------------
// 公共（无 6 位 ID 鉴权）
// ---------------------------------------------------------------------------

/** GET /event-registration/event-meta — 当前 OPEN 赛事元信息（Redis 缓存 60s） */
router.get(
  '/event-meta',
  asyncHandler(async (_req, res) => {
    const meta = await getOpenEventMeta();
    success(res, { event: meta ?? null });
  })
);

/** GET /event-registration/dictionaries — 当前 OPEN 赛事组别 + 科目字典 */
router.get(
  '/dictionaries',
  asyncHandler(async (_req, res) => {
    const dict = await getEventDictionaries();
    success(res, dict ?? null);
  })
);

/** POST /event-registration/teams — 创建参赛单位（5 r/h per IP） */
router.post(
  '/teams',
  eventTeamCreateRateLimit,
  validate(createTeamSchema),
  asyncHandler(async (req, res) => {
    const team = await createTeam(
      {
        eventId: req.body.eventId,
        fullName: req.body.fullName,
        shortName: req.body.shortName ?? null,
        leaderName: req.body.leaderName,
        leaderPhone: req.body.leaderPhone,
        leaderEmail: req.body.leaderEmail || null,
        ip: getClientIp(req),
      },
      `ip:${getClientIp(req)}`
    );
    created(res, { teamCode: team!.teamCode, id: team!.id }, '参赛单位创建成功');
  })
);

/** POST /event-registration/teams/:code/reset-code — 领队凭旧 ID + 手机号重置（3 r/h） */
router.post(
  '/teams/:code/reset-code',
  eventResetCodeRateLimit,
  validate(resetCodeByLeaderSchema),
  asyncHandler(async (req, res) => {
    const result = await resetTeamCodeByLeader(
      req.body.teamCode,
      req.body.leaderPhone,
      undefined,
      `leader:${req.body.leaderPhone.slice(0, 3)}****${req.body.leaderPhone.slice(-4)}`
    );
    success(res, result, '参赛单位 ID 已重置，请妥善保存新 ID');
  })
);

// ---------------------------------------------------------------------------
// 以下路由均需 6 位 ID 鉴权（eventTeamAuth）
// ---------------------------------------------------------------------------

/** GET /event-registration/teams/:code — 加载完整报名单（身份证脱敏） */
router.get(
  '/teams/:code',
  eventTeamAuth,
  asyncHandler(async (req, res) => {
    success(res, toTeamPublicView(req.eventTeam!));
  })
);

/** PATCH /event-registration/teams/:code — 更新单位基本信息（乐观锁） */
router.patch(
  '/teams/:code',
  eventTeamAuth,
  assertEventTeamVersion,
  validate(updateTeamSchema),
  asyncHandler(async (req, res) => {
    const team = await updateTeam(req.eventTeam!.id, req.body, req.eventActorLabel!);
    success(res, { version: team.version }, '单位信息已更新');
  })
);

/** POST /event-registration/teams/:code/members — 新增学员（含科目） */
router.post(
  '/teams/:code/members',
  eventTeamAuth,
  assertEventTeamVersion,
  validate(upsertMemberSchema),
  asyncHandler(async (req, res) => {
    assertTeamEditable(req.eventTeam!.status);
    const member = await createMember(
      req.eventTeam!.id,
      req.eventTeam!.eventId,
      {
        name: req.body.name,
        studentNo: req.body.studentNo ?? null,
        idNumber: req.body.idNumber || null,
        phone: req.body.phone ?? null,
        ageGroupId: req.body.ageGroupId,
        instructorId: req.body.instructorId ?? null,
        subjects: req.body.subjects,
      },
      req.eventActorLabel!
    );
    created(res, { memberId: member.id }, '学员已添加');
  })
);

/** PATCH /event-registration/teams/:code/members/:memberId — 修改学员 */
router.patch(
  '/teams/:code/members/:memberId',
  eventTeamAuth,
  assertEventTeamVersion,
  validate(updateMemberSchema),
  asyncHandler(async (req, res) => {
    assertTeamEditable(req.eventTeam!.status);
    const member = await updateMember(
      req.eventTeam!.id,
      req.eventTeam!.eventId,
      Number(req.params.memberId),
      {
        ...(req.body.name !== undefined ? { name: req.body.name } : {}),
        ...(req.body.studentNo !== undefined ? { studentNo: req.body.studentNo } : {}),
        ...(req.body.idNumber !== undefined ? { idNumber: req.body.idNumber || null } : {}),
        ...(req.body.phone !== undefined ? { phone: req.body.phone } : {}),
        ...(req.body.ageGroupId !== undefined ? { ageGroupId: req.body.ageGroupId } : {}),
        ...(req.body.instructorId !== undefined ? { instructorId: req.body.instructorId } : {}),
        ...(req.body.subjects !== undefined ? { subjects: req.body.subjects } : {}),
      },
      req.eventActorLabel!
    );
    success(res, { memberId: member.id }, '学员信息已更新');
  })
);

/** DELETE /event-registration/teams/:code/members/:memberId — 删除学员 */
router.delete(
  '/teams/:code/members/:memberId',
  eventTeamAuth,
  assertEventTeamVersion,
  asyncHandler(async (req, res) => {
    assertTeamEditable(req.eventTeam!.status);
    await deleteMember(req.eventTeam!.id, Number(req.params.memberId), req.eventActorLabel!);
    success(res, { deleted: true }, '学员已删除');
  })
);

/** POST /event-registration/teams/:code/submit — 提交报名（DRAFT/REJECTED → SUBMITTED） */
router.post(
  '/teams/:code/submit',
  eventTeamAuth,
  assertEventTeamVersion,
  validate(submitSchema),
  asyncHandler(async (req, res) => {
    const team = req.eventTeam!;
    if (team.status !== 'DRAFT' && team.status !== 'REJECTED') {
      throw new HttpError('当前状态不可提交', 409);
    }
    const updated = await submitTeam(team.id, req.eventActorLabel!);
    success(res, { status: updated.status, version: updated.version }, '报名已提交，请等待审核');
  })
);

/** POST /event-registration/teams/:code/instructors — 新增教官 */
router.post(
  '/teams/:code/instructors',
  eventTeamAuth,
  assertEventTeamVersion,
  validate(createInstructorSchema),
  asyncHandler(async (req, res) => {
    assertTeamEditable(req.eventTeam!.status);
    const instructor = await createInstructor(
      req.eventTeam!.id,
      {
        name: req.body.name,
        instructorNo: req.body.instructorNo ?? null,
        idNumber: req.body.idNumber || null,
        phone: req.body.phone ?? null,
      },
      req.eventActorLabel!
    );
    created(res, { instructorId: instructor.id }, '教官已添加');
  })
);

/** GET /event-registration/teams/:code/instructors/lookup?keyword= — 教官自动联想 */
router.get(
  '/teams/:code/instructors/lookup',
  eventTeamAuth,
  asyncHandler(async (req, res) => {
    const instructors = await lookupInstructors(req.eventTeam!.id, String(req.query.keyword ?? ''));
    success(res, instructors);
  })
);

/** POST /event-registration/teams/:code/attachments — 上传/替换附件（multipart，字段 file） */
router.post(
  '/teams/:code/attachments',
  eventTeamAuth,
  attachmentUpload.single('file'),
  asyncHandler(async (req, res) => {
    // 附件任何状态均可补传（spec 3.5）
    const file = req.file;
    if (!file) throw new HttpError('未收到文件（字段名应为 file）', 400);
    const type = String(req.body.type ?? 'OTHER').toUpperCase();
    if (!['SAFETY_COMMITMENT', 'INSURANCE', 'SUMMARY', 'OTHER'].includes(type)) {
      throw new HttpError('附件类型不合法', 400);
    }
    const result = await uploadAttachment({
      teamId: req.eventTeam!.id,
      type: type as any,
      file,
      ip: getClientIp(req),
      ua: req.headers['user-agent'],
      actorLabel: req.eventActorLabel!,
    });
    created(res, result, '附件已上传');
  })
);

/** DELETE /event-registration/teams/:code/attachments/:attId — 删除附件 */
router.delete(
  '/teams/:code/attachments/:attId',
  eventTeamAuth,
  asyncHandler(async (req, res) => {
    await deleteAttachment(req.eventTeam!.id, Number(req.params.attId), req.eventActorLabel!);
    success(res, { deleted: true }, '附件已删除');
  })
);

/**
 * GET /event-registration/teams/:code/attachments/:attId/download — 下载附件（鉴权后流式输出）
 * 原“preview 302 重定向”会泄露 storageKey 给任何能拿到 teamCode 的访问者——存储是 sha256 但暴露后
 * 该 URL 永久可访问。改为鉴权后 read stream，同时 Content-Disposition: attachment 强制下载避免内联渲染。
 */
router.get(
  '/teams/:code/attachments/:attId/download',
  eventTeamAuth,
  asyncHandler(async (req, res) => {
    const attachment = req.eventTeam!.attachments.find((att) => att.id === Number(req.params.attId));
    if (!attachment) throw new HttpError('附件不存在', 404);

    const filePath = getAttachmentPath(attachment.storageKey);
    if (!fs.existsSync(filePath)) throw new HttpError('附件文件已丢失', 404);
    res.setHeader('Content-Type', attachment.mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const encodedName = encodeURIComponent(attachment.filename);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodedName}"; filename*=UTF-8''${encodedName}`
    );
    fs.createReadStream(filePath).pipe(res);
  })
);

/** POST /event-registration/teams/:code/batch-import-members — Excel 批量导入（JSON 数组） */
router.post(
  '/teams/:code/batch-import-members',
  eventTeamAuth,
  validate(batchImportSchema),
  asyncHandler(async (req, res) => {
    assertTeamEditable(req.eventTeam!.status);
    const result = await batchImportMembers(
      req.eventTeam!.id,
      req.eventTeam!.eventId,
      req.body.rows,
      req.eventActorLabel!
    );
    success(res, result);
  })
);

/** GET /event-registration/teams/:code/template — 下载 Excel 导入模板 */
router.get(
  '/teams/:code/template',
  eventTeamAuth,
  asyncHandler(async (req, res) => {
    const buffer = await buildImportTemplate(req.eventTeam!.eventId);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename="event-member-import-template.xlsx"');
    res.send(buffer);
  })
);

export default router;
