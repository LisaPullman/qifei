import { z } from 'zod';

/**
 * 赛事报名模块 zod 校验（spec 17.1 eventValidators.ts）
 * 所有 schema 输出值都会被 validate 中间件写回 req.body/query。
 */

const phoneSchema = z
  .string()
  .trim()
  .regex(/^1[3-9]\d{9}$/, '手机号格式不正确');

const idNumberSchema = z
  .string()
  .trim()
  .regex(/^\d{15}$|^\d{17}[\dXx]$/, '身份证号格式不正确');

export const createTeamSchema = z.object({
  eventId: z.coerce.number().int().positive().optional(),
  fullName: z.string().trim().min(4, '参赛单位完整全称至少 4 个字').max(120),
  shortName: z.string().trim().max(60).optional().nullable(),
  leaderName: z.string().trim().min(1, '领队姓名必填').max(40),
  leaderPhone: phoneSchema,
  leaderEmail: z.string().trim().email('邮箱格式不正确').max(120).optional().nullable().or(z.literal('')),
});

export const updateTeamSchema = z.object({
  fullName: z.string().trim().min(4).max(120).optional(),
  shortName: z.string().trim().max(60).optional().nullable(),
  leaderName: z.string().trim().min(1).max(40).optional(),
  leaderPhone: phoneSchema.optional(),
  leaderEmail: z.string().trim().email().max(120).optional().nullable().or(z.literal('')),
  lastSeenVersion: z.coerce.number().int().optional(),
});

export const subjectRefSchema = z.union([
  z.object({ subjectId: z.coerce.number().int().positive() }),
  z.object({ subjectCode: z.string().trim().min(1) }),
  z.coerce.number().int().positive().transform((id) => ({ subjectId: id })),
]);

export const upsertMemberSchema = z.object({
  name: z.string().trim().min(1, '学员姓名必填').max(40),
  studentNo: z.string().trim().max(64).optional().nullable(),
  idNumber: idNumberSchema.optional().nullable().or(z.literal('')),
  phone: z.string().trim().max(20).optional().nullable(),
  ageGroupId: z.coerce.number().int().positive({ message: '组别必选' }),
  instructorId: z.coerce.number().int().positive().optional().nullable(),
  subjects: z.array(subjectRefSchema).min(1, '至少选择 1 个科目').max(3, '科目最多 3 个'),
  lastSeenVersion: z.coerce.number().int().optional(),
});

export const updateMemberSchema = upsertMemberSchema.partial().refine(
  (data) => Object.keys(data).length > 1, // 除 lastSeenVersion 外至少一个字段
  { message: '没有需要修改的字段' }
);

export const createInstructorSchema = z.object({
  name: z.string().trim().min(1, '教官姓名必填').max(40),
  instructorNo: z.string().trim().max(64).optional().nullable(),
  idNumber: idNumberSchema.optional().nullable().or(z.literal('')),
  phone: z.string().trim().max(20).optional().nullable(),
  lastSeenVersion: z.coerce.number().int().optional(),
});

export const submitSchema = z.object({
  lastSeenVersion: z.coerce.number().int(),
});

export const resetCodeByLeaderSchema = z.object({
  teamCode: z.string().trim().regex(/^\d{6}$/, '参赛单位 ID 为 6 位数字'),
  leaderPhone: phoneSchema,
});

export const batchImportSchema = z.object({
  rows: z
    .array(
      z.object({
        name: z.string().optional(),
        studentNo: z.string().optional(),
        idNumber: z.string().optional(),
        phone: z.string().optional(),
        ageGroup: z.string().optional(),
        subject1: z.string().optional(),
        subject2: z.string().optional(),
        subject3: z.string().optional(),
        instructorName: z.string().optional(),
        instructorNo: z.string().optional(),
      })
    )
    .min(1, '导入文件中没有学员数据')
    .max(200, '单次最多导入 200 名学员'),
});

// ---------------------------------------------------------------------------
// 后台
// ---------------------------------------------------------------------------

export const createEventCompetitionSchema = z.object({
  title: z.string().trim().min(2, '赛事名称必填').max(120),
  year: z.coerce.number().int().min(2000).max(2100),
  description: z.string().trim().max(2000).optional().nullable(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  eventDate: z.coerce.date(),
  location: z.string().trim().min(1, '举办地点必填').max(80),
  status: z.enum(['DRAFT', 'OPEN', 'CLOSED', 'ARCHIVED']).default('DRAFT'),
});

export const updateEventCompetitionSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(2000).optional().nullable(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  eventDate: z.coerce.date().optional(),
  location: z.string().trim().max(80).optional(),
  status: z.enum(['DRAFT', 'OPEN', 'CLOSED', 'ARCHIVED']).optional(),
});

export const rejectTeamSchema = z.object({
  note: z.string().trim().min(1, '驳回备注必填').max(500),
});

export const adminResetCodeSchema = z.object({
  newCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, '新 ID 必须为 6 位数字')
    .optional(),
});

export const listTeamsQuerySchema = z.object({
  eventId: z.coerce.number().int().positive().optional(),
  status: z.enum(['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED']).optional(),
  keyword: z.string().trim().max(60).optional(),
  ageGroupId: z.coerce.number().int().positive().optional(),
  subjectId: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const exportQuerySchema = z.object({
  eventId: z.coerce.number().int().positive(),
  status: z.enum(['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED']).optional(),
});
