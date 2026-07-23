import { Router } from 'express';
import bcrypt from 'bcrypt';

import prisma from '../../config/prisma';
import { requireAuth } from '../../middlewares/auth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';
import { createCrudRouter, stripUndefined } from '../../utils/crudHandler';
import { invalidateCache } from '../../middlewares/cache';
import { createInitialPassword, createStudentNumber } from '../../services/studentNumber';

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

// Student creation is intentionally explicit: it allocates a login account and returns
// the one-time password exactly once, while list/detail responses never expose hashes.
router.post('/students', asyncHandler(async (req, res) => {
  const initialPassword = String(req.body?.initialPassword || createInitialPassword());
  if (initialPassword.length < 8) throw new HttpError('初始密码至少 8 位', 400);
  for (let retry = 0; retry < 3; retry += 1) {
    try {
      const student = await prisma.student.create({ data: {
        name: String(req.body?.name || '').trim(),
        birthDate: toDate(req.body?.birthDate) || new Date(),
        school: req.body?.school || null, gradeLevel: toNumber(req.body?.gradeLevel),
        photoUrl: req.body?.photoUrl || null, homeAddress: req.body?.homeAddress || null,
        guardianName: req.body?.guardianName || null, guardianEmployer: req.body?.guardianEmployer || null,
        guardianJobTitle: req.body?.guardianJobTitle || null, guardianPhone: req.body?.guardianPhone || null,
        idNumber: req.body?.idNumber || null, studentNo: await createStudentNumber(),
        passwordHash: await bcrypt.hash(initialPassword, 10), isPublicPhoto: Boolean(req.body?.isPublicPhoto),
      } });
      await invalidateCache('students:*');
      return res.status(201).json({ ...student, passwordHash: undefined, initialPassword });
    } catch (error: any) { if (error?.code !== 'P2002' || retry === 2) throw error; }
  }
}));
router.post('/students/:id/reset-password', asyncHandler(async (req, res) => {
  const id = toNumber(req.params.id); if (!id) throw new HttpError('Invalid id', 400);
  const initialPassword = String(req.body?.password || createInitialPassword());
  if (initialPassword.length < 8) throw new HttpError('密码至少 8 位', 400);
  await prisma.student.update({ where: { id }, data: { passwordHash: await bcrypt.hash(initialPassword, 10) } });
  res.json({ initialPassword });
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
  asyncHandler(async (_req, res) => {
    const items = await prisma.examQuestion.findMany({ orderBy: { id: 'desc' } });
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

export default router;
