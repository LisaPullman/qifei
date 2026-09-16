import { Router } from 'express';
import prisma from '../../config/prisma';
import { requireAuth } from '../../middlewares/auth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';
import { createCrudRouter, stripUndefined } from '../../utils/crudHandler';
import { invalidateCache } from '../../middlewares/cache';
import {
  buildExamQuestionSearchWhere,
  normalizeExamQuestionKeyword,
} from '../../utils/examQuestionSearch';
import eventAdminRouter from './admin/event';

const router = Router();

const toNumber = (value: unknown) => {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

const toDate = (value: unknown) => {
  if (!value) return null;
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date;
};

router.use(requireAuth, requireAdmin);

// Students CRUD router
const studentsRouter = createCrudRouter(
  {
    model: 'student',
    transformResponse: (student) => { const { passwordHash, ...safeStudent } = student; return safeStudent; },
    validateCreate: (data) => ({
      studentNo: String(data.studentNo || '').trim().toUpperCase(),
      name: String(data.name),
      birthDate: toDate(data.birthDate) || new Date(),
      school: data.school ?? null,
      gradeLevel: toNumber(data.gradeLevel),
      photoUrl: data.photoUrl ?? null,
      homeAddress: data.homeAddress ?? null,
      guardianName: data.guardianName ?? null,
      guardianEmployer: data.guardianEmployer ?? null,
      guardianJobTitle: data.guardianJobTitle ?? null,
      guardianPhone: data.guardianPhone ?? null,
      idNumber: data.idNumber ?? null,
    }),
    validateUpdate: (data) => stripUndefined({
      studentNo: data.studentNo === undefined ? undefined : String(data.studentNo).trim().toUpperCase(),
      name: data.name,
      birthDate: toDate(data.birthDate),
      school: data.school,
      gradeLevel: toNumber(data.gradeLevel),
      photoUrl: data.photoUrl,
      homeAddress: data.homeAddress,
      guardianName: data.guardianName,
      guardianEmployer: data.guardianEmployer,
      guardianJobTitle: data.guardianJobTitle,
      guardianPhone: data.guardianPhone,
      idNumber: data.idNumber,
    }),
    beforeUpdate: async (id, data) => {
      if (typeof data.studentNo === 'string') {
        if (!data.studentNo) throw new HttpError('学生 ID 不能为空', 400);
        if (data.studentNo.length > 64) throw new HttpError('学生 ID 不能超过 64 个字符', 400);
        const duplicate = await prisma.student.findFirst({
          where: { studentNo: data.studentNo, id: { not: id } },
          select: { id: true },
        });
        if (duplicate) throw new HttpError('该学生 ID 已存在，请使用其他 ID', 409);
      }
      return data;
    },
    afterCreate: async () => {
      await invalidateCache('students:*');
    },
    afterUpdate: async () => {
      await invalidateCache('students:*');
    },
    afterDelete: async () => {
      await invalidateCache('students:*');
    }
  },
  { paginate: false }
);

// The administrator supplies the unique student login ID. The shared exam password is
// enforced only by the login route and cannot be written through the management API.
router.post('/students', asyncHandler(async (req, res) => {
  const studentNo = String(req.body?.studentNo || '').trim().toUpperCase();
  const name = String(req.body?.name || '').trim();
  if (!studentNo) throw new HttpError('学生 ID 不能为空', 400);
  if (studentNo.length > 64) throw new HttpError('学生 ID 不能超过 64 个字符', 400);
  if (!name) throw new HttpError('学生姓名不能为空', 400);

  try {
    const student = await prisma.student.create({ data: {
      name,
      birthDate: toDate(req.body?.birthDate) || new Date(),
      school: req.body?.school || null, gradeLevel: toNumber(req.body?.gradeLevel),
      photoUrl: req.body?.photoUrl || null, homeAddress: req.body?.homeAddress || null,
      guardianName: req.body?.guardianName || null, guardianEmployer: req.body?.guardianEmployer || null,
      guardianJobTitle: req.body?.guardianJobTitle || null, guardianPhone: req.body?.guardianPhone || null,
      idNumber: req.body?.idNumber || null, studentNo,
      isPublicPhoto: Boolean(req.body?.isPublicPhoto),
    } });
    await invalidateCache('students:*');
    const { passwordHash: _passwordHash, ...safeStudent } = student;
    return res.status(201).json(safeStudent);
  } catch (error: any) {
    if (error?.code === 'P2002') throw new HttpError('该学生 ID 已存在，请使用其他 ID', 409);
    throw error;
  }
}));

router.post('/students/batch-import', asyncHandler(async (req, res) => {
  const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
  if (!rows.length) throw new HttpError('导入文件中没有学生数据', 400);
  if (rows.length > 500) throw new HttpError('单次最多导入 500 名学生', 400);

  const errors: Array<{ row: number; studentNo: string; message: string }> = [];
  const seen = new Set<string>();
  const candidates: Array<{
    row: number;
    studentNo: string;
    data: {
      studentNo: string;
      name: string;
      birthDate: Date;
      school: string | null;
      gradeLevel: number | null;
      photoUrl: string | null;
      homeAddress: string | null;
      guardianName: string | null;
      guardianEmployer: string | null;
      guardianJobTitle: string | null;
      guardianPhone: string | null;
      idNumber: string | null;
      isPublicPhoto: boolean;
    };
  }> = [];

  rows.forEach((raw: any, index: number) => {
    const row = index + 2;
    const studentNo = String(raw?.studentNo || '').trim().toUpperCase();
    const name = String(raw?.name || '').trim();
    const birthDate = toDate(raw?.birthDate);
    const gradeLevel = toNumber(raw?.gradeLevel);

    if (!studentNo) errors.push({ row, studentNo, message: '学生 ID 不能为空' });
    else if (studentNo.length > 64) errors.push({ row, studentNo, message: '学生 ID 不能超过 64 个字符' });
    else if (seen.has(studentNo)) errors.push({ row, studentNo, message: '文件内学生 ID 重复' });
    else if (!name) errors.push({ row, studentNo, message: '姓名不能为空' });
    else if (!birthDate) errors.push({ row, studentNo, message: '出生日期无效，请使用 YYYY-MM-DD' });
    else if (raw?.gradeLevel !== null && raw?.gradeLevel !== undefined && raw?.gradeLevel !== '' && gradeLevel === null) {
      errors.push({ row, studentNo, message: '年级必须是数字' });
    } else {
      candidates.push({
        row,
        studentNo,
        data: {
          studentNo,
          name,
          birthDate,
          school: raw?.school ? String(raw.school).trim() : null,
          gradeLevel,
          photoUrl: raw?.photoUrl ? String(raw.photoUrl).trim() : null,
          homeAddress: raw?.homeAddress ? String(raw.homeAddress).trim() : null,
          guardianName: raw?.guardianName ? String(raw.guardianName).trim() : null,
          guardianEmployer: raw?.guardianEmployer ? String(raw.guardianEmployer).trim() : null,
          guardianJobTitle: raw?.guardianJobTitle ? String(raw.guardianJobTitle).trim() : null,
          guardianPhone: raw?.guardianPhone ? String(raw.guardianPhone).trim() : null,
          idNumber: raw?.idNumber ? String(raw.idNumber).trim() : null,
          isPublicPhoto: raw?.isPublicPhoto === true || ['是', 'TRUE', '1'].includes(String(raw?.isPublicPhoto || '').trim().toUpperCase()),
        },
      });
      seen.add(studentNo);
    }
  });

  const existing = candidates.length
    ? await prisma.student.findMany({
        where: { studentNo: { in: candidates.map((item) => item.studentNo) } },
        select: { studentNo: true },
      })
    : [];
  const existingIds = new Set(existing.map((student) => student.studentNo));
  const valid = candidates.filter((candidate) => {
    if (!existingIds.has(candidate.studentNo)) return true;
    errors.push({ row: candidate.row, studentNo: candidate.studentNo, message: '该学生 ID 已存在' });
    return false;
  });

  if (valid.length) {
    await prisma.student.createMany({ data: valid.map((candidate) => candidate.data) });
    await invalidateCache('students:*');
  }

  errors.sort((a, b) => a.row - b.row);
  res.status(valid.length ? 201 : 200).json({
    successCount: valid.length,
    failedCount: errors.length,
    errors,
  });
}));

router.patch('/students/:id/photo-public', asyncHandler(async (req, res) => {
  const id = toNumber(req.params.id); if (!id) throw new HttpError('Invalid id', 400);
  const student = await prisma.student.update({ where: { id }, data: { isPublicPhoto: Boolean(req.body?.isPublicPhoto) } });
  await invalidateCache('leaderboard:*'); res.json({ id: student.id, isPublicPhoto: student.isPublicPhoto });
}));
router.use('/students', studentsRouter);

// Exam Questions
router.get(
  '/exam-questions',
  asyncHandler(async (req, res) => {
    const keyword = normalizeExamQuestionKeyword(req.query.keyword);
    if (keyword.length > 100) {
      throw new HttpError('搜索关键词不能超过 100 个字符', 400);
    }

    const items = await prisma.examQuestion.findMany({
      where: buildExamQuestionSearchWhere(keyword),
      orderBy: { id: 'desc' },
    });
    res.json(items);
  })
);

router.post(
  '/exam-questions',
  asyncHandler(async (req, res) => {
    const correctOption = String(req.body?.correctOption || '').toUpperCase();
    if (!req.body?.questionText || !req.body?.optionA || !req.body?.optionB || !req.body?.optionC) {
      throw new HttpError('questionText and options are required', 400);
    }
    if (!['A', 'B', 'C'].includes(correctOption)) {
      throw new HttpError('correctOption must be A/B/C', 400);
    }
    const item = await prisma.examQuestion.create({
      data: {
        questionText: String(req.body.questionText),
        optionA: String(req.body.optionA),
        optionB: String(req.body.optionB),
        optionC: String(req.body.optionC),
        correctOption,
        difficulty: req.body.difficulty || 'MEDIUM',
        points: toNumber(req.body.points) ?? 10,
        explanation: req.body.explanation ?? null,
        isActive: req.body.isActive ?? true,
      },
    });
    res.json(item);
  })
);

router.put(
  '/exam-questions/:id',
  asyncHandler(async (req, res) => {
    const id = toNumber(req.params.id);
    if (!id) throw new HttpError('Invalid id', 400);
    const correctOption = req.body?.correctOption
      ? String(req.body.correctOption).toUpperCase()
      : undefined;
    if (correctOption && !['A', 'B', 'C'].includes(correctOption)) {
      throw new HttpError('correctOption must be A/B/C', 400);
    }
    const item = await prisma.examQuestion.update({
      where: { id },
      data: {
        questionText: req.body.questionText ?? undefined,
        optionA: req.body.optionA ?? undefined,
        optionB: req.body.optionB ?? undefined,
        optionC: req.body.optionC ?? undefined,
        correctOption,
        difficulty: req.body.difficulty ?? undefined,
        points: toNumber(req.body.points) ?? undefined,
        explanation: req.body.explanation ?? undefined,
        isActive: req.body.isActive ?? undefined,
      },
    });
    res.json(item);
  })
);

router.delete(
  '/exam-questions/:id',
  asyncHandler(async (req, res) => {
    const id = toNumber(req.params.id);
    if (!id) throw new HttpError('Invalid id', 400);
    await prisma.examQuestion.delete({ where: { id } });
    res.json({ success: true });
  })
);

// Exams
router.get(
  '/exams',
  asyncHandler(async (_req, res) => {
    const items = await prisma.exam.findMany({ orderBy: { id: 'desc' } });
    res.json(items);
  })
);

router.post(
  '/exams',
  asyncHandler(async (req, res) => {
    if (!req.body?.title) {
      throw new HttpError('title is required', 400);
    }
    const item = await prisma.exam.create({
      data: {
        title: String(req.body.title),
        description: req.body.description ?? null,
        totalQuestions: toNumber(req.body.totalQuestions) ?? 10,
        durationMinutes: toNumber(req.body.durationMinutes) ?? 30,
        passingScore: toNumber(req.body.passingScore) ?? 80,
        maxAttempts: toNumber(req.body.maxAttempts) ?? 1,
        isActive: req.body.isActive ?? true,
        startDate: toDate(req.body.startDate),
        endDate: toDate(req.body.endDate),
      },
    });
    res.json(item);
  })
);

router.put(
  '/exams/:id',
  asyncHandler(async (req, res) => {
    const id = toNumber(req.params.id);
    if (!id) throw new HttpError('Invalid id', 400);
    const item = await prisma.exam.update({
      where: { id },
      data: {
        title: req.body.title ?? undefined,
        description: req.body.description ?? undefined,
        totalQuestions: toNumber(req.body.totalQuestions) ?? undefined,
        durationMinutes: toNumber(req.body.durationMinutes) ?? undefined,
        passingScore: toNumber(req.body.passingScore) ?? undefined,
        maxAttempts: toNumber(req.body.maxAttempts) ?? undefined,
        isActive: req.body.isActive ?? undefined,
        startDate: toDate(req.body.startDate) ?? undefined,
        endDate: toDate(req.body.endDate) ?? undefined,
      },
    });
    res.json(item);
  })
);

router.delete(
  '/exams/:id',
  asyncHandler(async (req, res) => {
    const id = toNumber(req.params.id);
    if (!id) throw new HttpError('Invalid id', 400);
    await prisma.exam.delete({ where: { id } });
    res.json({ success: true });
  })
);

// Exam Attempts
router.get(
  '/exam-attempts',
  asyncHandler(async (req, res) => {
    const where = { ...(req.query.studentId ? { studentId: toNumber(req.query.studentId) } : {}), ...(req.query.examId ? { examId: toNumber(req.query.examId) } : {}), ...(req.query.passed !== undefined ? { passed: String(req.query.passed) === 'true' } : {}) };
    const items = await prisma.examAttempt.findMany({ where, orderBy: { id: 'desc' }, include: { student: { select: { studentNo: true, name: true } }, exam: { select: { title: true } } } });
    res.json(items);
  })
);

router.get('/attempts/:id', asyncHandler(async (req, res) => {
  const id = toNumber(req.params.id); if (!id) throw new HttpError('Invalid id', 400);
  const item = await prisma.examAttempt.findUnique({ where: { id }, include: { student: { select: { studentNo: true, name: true } }, exam: true, results: { include: { question: true } }, suspiciousEvents: true } });
  if (!item) throw new HttpError('Not found', 404); res.json(item);
}));

router.post(
  '/exam-attempts',
  asyncHandler(async (req, res) => {
    if (!req.body?.studentName) {
      throw new HttpError('studentName is required', 400);
    }
    const item = await prisma.examAttempt.create({
      data: {
        studentName: String(req.body.studentName),
        studentId: toNumber(req.body.studentId),
        examId: toNumber(req.body.examId),
        startedAt: toDate(req.body.startedAt) ?? undefined,
        submittedAt: toDate(req.body.submittedAt),
        score: toNumber(req.body.score),
        totalScore: toNumber(req.body.totalScore),
        passed: req.body.passed ?? undefined,
        questionIds: req.body.questionIds ?? [],
        answers: req.body.answers ?? null,
        durationSeconds: toNumber(req.body.durationSeconds),
        status: req.body.status ?? undefined,
      },
    });
    res.json(item);
  })
);

router.put(
  '/exam-attempts/:id',
  asyncHandler(async (req, res) => {
    const id = toNumber(req.params.id);
    if (!id) throw new HttpError('Invalid id', 400);
    const item = await prisma.examAttempt.update({
      where: { id },
      data: {
        studentName: req.body.studentName ?? undefined,
        studentId: toNumber(req.body.studentId) ?? undefined,
        examId: toNumber(req.body.examId) ?? undefined,
        startedAt: toDate(req.body.startedAt) ?? undefined,
        submittedAt: toDate(req.body.submittedAt) ?? undefined,
        score: toNumber(req.body.score) ?? undefined,
        totalScore: toNumber(req.body.totalScore) ?? undefined,
        passed: req.body.passed ?? undefined,
        questionIds: req.body.questionIds ?? undefined,
        answers: req.body.answers ?? undefined,
        durationSeconds: toNumber(req.body.durationSeconds) ?? undefined,
        status: req.body.status ?? undefined,
      },
    });
    res.json(item);
  })
);

router.delete(
  '/exam-attempts/:id',
  asyncHandler(async (req, res) => {
    const id = toNumber(req.params.id);
    if (!id) throw new HttpError('Invalid id', 400);
    await prisma.examAttempt.delete({ where: { id } });
    res.json({ success: true });
  })
);

// Exam Results
router.get(
  '/exam-results',
  asyncHandler(async (_req, res) => {
    const items = await prisma.examResult.findMany({ orderBy: { id: 'desc' } });
    res.json(items);
  })
);

router.post(
  '/exam-results',
  asyncHandler(async (req, res) => {
    const attemptId = toNumber(req.body.attemptId);
    const questionId = toNumber(req.body.questionId);
    if (!attemptId || !questionId) {
      throw new HttpError('attemptId and questionId are required', 400);
    }
    const item = await prisma.examResult.create({
      data: {
        attemptId,
        questionId,
        selectedOption: req.body.selectedOption ?? null,
        isCorrect: !!req.body.isCorrect,
        pointsEarned: toNumber(req.body.pointsEarned) ?? 0,
        timeSpent: toNumber(req.body.timeSpent),
      },
    });
    res.json(item);
  })
);

router.put(
  '/exam-results/:id',
  asyncHandler(async (req, res) => {
    const id = toNumber(req.params.id);
    if (!id) throw new HttpError('Invalid id', 400);
    const item = await prisma.examResult.update({
      where: { id },
      data: {
        selectedOption: req.body.selectedOption ?? undefined,
        isCorrect: req.body.isCorrect ?? undefined,
        pointsEarned: toNumber(req.body.pointsEarned) ?? undefined,
        timeSpent: toNumber(req.body.timeSpent) ?? undefined,
      },
    });
    res.json(item);
  })
);

router.delete(
  '/exam-results/:id',
  asyncHandler(async (req, res) => {
    const id = toNumber(req.params.id);
    if (!id) throw new HttpError('Invalid id', 400);
    await prisma.examResult.delete({ where: { id } });
    res.json({ success: true });
  })
);

// ============================================================
// 赛事报名模块后台管理（/admin/event/*）
// 继承本文件顶部的 requireAuth + requireAdmin
// ============================================================
router.use('/event', eventAdminRouter);

export default router;
