import { z } from 'zod';

export const startExamSchema = z.object({
  name: z.string()
    .min(1, '姓名不能为空')
    .max(100, '姓名不能超过100个字符')
    .regex(/^[\u4e00-\u9fa5a-zA-Z0-9\s]+$/, '姓名只能包含中文、英文、数字和空格')
    .transform(name => name.trim().replace(/\s+/g, ' '))
});

export const submitAnswerSchema = z.object({
  attemptId: z.number().int().positive('无效的考试记录ID'),
  questionId: z.number().int().positive('无效的题目ID'),
  selectedOption: z.enum(['A', 'B', 'C'], { errorMap: () => ({ message: '选项只能是A、B或C' }) })
});

export const submitExamSchema = z.object({
  attemptId: z.number().int().positive('无效的考试记录ID'),
  answers: z.array(
    z.object({
      questionId: z.number().int().positive('无效的题目ID'),
      option: z.enum(['A', 'B', 'C'], { errorMap: () => ({ message: '选项只能是A、B或C' }) })
    })
  )
    .min(1, '至少需要提交一道题的答案')
    .max(100, '最多只能提交100道题的答案')
});

export const createExamQuestionSchema = z.object({
  questionText: z.string()
    .min(10, '题目内容不能少于10个字符')
    .max(1000, '题目内容不能超过1000个字符')
    .refine(text => !/<script[^>]*>.*?<\/script>/gi.test(text), '题目内容不能包含脚本'),
  optionA: z.string().min(1, '选项A不能为空').max(500, '选项A不能超过500个字符'),
  optionB: z.string().min(1, '选项B不能为空').max(500, '选项B不能超过500个字符'),
  optionC: z.string().min(1, '选项C不能为空').max(500, '选项C不能超过500个字符'),
  correctOption: z.enum(['A', 'B', 'C'], { errorMap: () => ({ message: '正确答案只能是A、B或C' }) }),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).optional(),
  points: z.number().int().min(1).max(100).optional(),
  explanation: z.string().max(2000, '解析不能超过2000个字符').optional(),
  isActive: z.boolean().optional()
});

export const updateExamQuestionSchema = createExamQuestionSchema.partial();

export const examParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, '无效的考试ID').transform(Number)
});

export const examAttemptParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, '无效的考试记录ID').transform(Number)
});

export type StartExamInput = z.infer<typeof startExamSchema>;
export type SubmitAnswerInput = z.infer<typeof submitAnswerSchema>;
export type SubmitExamInput = z.infer<typeof submitExamSchema>;
export type CreateExamQuestionInput = z.infer<typeof createExamQuestionSchema>;
export type UpdateExamQuestionInput = z.infer<typeof updateExamQuestionSchema>;
export type ExamParams = z.infer<typeof examParamsSchema>;
export type ExamAttemptParams = z.infer<typeof examAttemptParamsSchema>;
