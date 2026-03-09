import { z } from 'zod';

export const createStudentSchema = z.object({
  name: z.string()
    .min(1, '姓名不能为空')
    .max(100, '姓名不能超过100个字符')
    .regex(/^[\u4e00-\u9fa5a-zA-Z\s]+$/, '姓名只能包含中文、英文和空格'),
  birthDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, '出生日期格式不正确，应为YYYY-MM-DD')
    .refine(date => {
      const parsed = new Date(date);
      const now = new Date();
      const minDate = new Date(now.getFullYear() - 100, now.getMonth(), now.getDate());
      return !isNaN(parsed.getTime()) && parsed <= now && parsed >= minDate;
    }, '出生日期无效'),
  school: z.string().max(200, '学校名称不能超过200个字符').optional(),
  gradeLevel: z.number().int().min(1).max(12).optional(),
  parentId: z.number().int().positive().optional(),
  photoUrl: z.string().url('头像URL格式不正确').optional(),
  homeAddress: z.string().max(500, '家庭地址不能超过500个字符').optional(),
  guardianName: z.string().max(100, '监护人姓名不能超过100个字符').optional(),
  guardianEmployer: z.string().max(200, '监护人单位不能超过200个字符').optional(),
  guardianJobTitle: z.string().max(100, '监护人职务不能超过100个字符').optional(),
  guardianPhone: z.string()
    .regex(/^1[3-9]\d{9}$/, '监护人电话格式不正确')
    .optional(),
  idNumber: z.string()
    .regex(/^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/, '身份证号格式不正确')
    .optional()
});

export const updateStudentSchema = createStudentSchema.partial();

export const studentParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, '无效的学生ID').transform(Number)
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;
export type StudentParams = z.infer<typeof studentParamsSchema>;
