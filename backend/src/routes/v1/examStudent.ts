import { Router } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../../config/prisma';
import redis from '../../config/redis';
import env from '../../config/env';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';
import { examLoginRateLimit } from '../../middlewares/rateLimit';
import { studentOnly } from '../../middlewares/studentOnly';
import { STUDENT_EXAM_PASSWORD } from '../../config/studentExam';

const router = Router();
const choices = ['A', 'B', 'C'];
const shuffle = <T,>(items: T[]) => { const result = [...items]; for (let i = result.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; } return result; };
const tokenPayload = (student: { id: number; name: string; studentNo: string | null }) => ({ studentId: student.id, name: student.name, studentNo: student.studentNo, role: 'STUDENT', type: 'exam-student' });
const publicQuestion = (q: { id: number; questionText: string; optionA: string; optionB: string; optionC: string; explanation?: string | null; question_categories?: { id: number; name: string } | null }) => ({ id: q.id, questionText: q.questionText, options: shuffle([{ key: 'A', text: q.optionA }, { key: 'B', text: q.optionB }, { key: 'C', text: q.optionC }]), category: q.question_categories ? { id: q.question_categories.id, name: q.question_categories.name } : null, ...(q.explanation !== undefined ? { explanation: q.explanation } : {}) });

router.post('/auth/login', examLoginRateLimit, asyncHandler(async (req, res) => {
  const studentNo = String(req.body?.studentNo || '').trim().toUpperCase();
  const password = String(req.body?.password || '');
  if (!studentNo || !password) throw new HttpError('学生 ID 和密码不能为空', 400);
  const student = await prisma.student.findUnique({ where: { studentNo } });
  if (!student || password !== STUDENT_EXAM_PASSWORD) throw new HttpError('学生 ID 或密码错误', 401);
  const payload = tokenPayload(student);
  const token = jwt.sign(payload, env.examStudentJwtSecret, { expiresIn: '15m', issuer: 'qifei-exam-student', audience: 'exam-student' });
  const refreshToken = jwt.sign(payload, env.examStudentJwtRefreshSecret, { expiresIn: '7d', issuer: 'qifei-exam-student', audience: 'exam-student' });
  await redis.set(`student:refresh:${student.id}:${refreshToken.slice(-16)}`, '1', 'EX', 7 * 86400);
  res.json({ token, refreshToken, student: { id: student.id, studentNo: student.studentNo, name: student.name, photoUrl: student.photoUrl } });
}));

router.post('/auth/refresh', asyncHandler(async (req, res) => {
  const refreshToken = String(req.body?.refreshToken || '');
  try {
    const payload = jwt.verify(refreshToken, env.examStudentJwtRefreshSecret, { issuer: 'qifei-exam-student', audience: 'exam-student' }) as { studentId: number; name: string; studentNo: string | null };
    if (!(await redis.get(`student:refresh:${payload.studentId}:${refreshToken.slice(-16)}`))) throw new Error('refresh token not in redis');
    // 仅签发业务声明；jwt.verify 带回的 exp/iat/iss/aud 必须丢弃，否则与 expiresIn 冲突
    const claims = { studentId: payload.studentId, name: payload.name, studentNo: payload.studentNo, role: 'STUDENT' as const, type: 'exam-student' as const };
    const token = jwt.sign(claims, env.examStudentJwtSecret, { expiresIn: '15m', issuer: 'qifei-exam-student', audience: 'exam-student' });
    res.json({ token, refreshToken });
  } catch { throw new HttpError('登录已过期', 401); }
}));
router.post('/auth/logout', studentOnly, asyncHandler(async (req, res) => { const refreshToken = String(req.body?.refreshToken || ''); const deleted = refreshToken ? await redis.del(`student:refresh:${req.user!.studentId}:${refreshToken.slice(-16)}`) : 0; res.json({ success: true, revoked: deleted > 0 }); }));

router.use(studentOnly);
router.get('/question-categories', asyncHandler(async (_req, res) => {
  const categories = await prisma.question_categories.findMany({
    where: { is_active: true }, orderBy: { id: 'asc' },
    include: { _count: { select: { exam_questions: { where: { isActive: true } } } } },
  });
  res.json(categories.map(category => ({ id: category.id, name: category.name, questionCount: category._count.exam_questions })));
}));
router.get('/me', asyncHandler(async (req, res) => {
  const student = await prisma.student.findUnique({ where: { id: req.user!.studentId }, select: { id: true, name: true, studentNo: true, photoUrl: true, wrongQuestions: { where: { removedAt: null }, select: { id: true } }, attempts: { where: { status: 'COMPLETED' }, select: { passed: true } } } });
  if (!student) throw new HttpError('学员不存在', 404);
  const attempts = student.attempts.length;
  res.json({ ...student, wrongQuestionCount: student.wrongQuestions.length, passRate: attempts ? Math.round(student.attempts.filter(a => a.passed).length * 100 / attempts) : 0 });
}));

router.post('/practice/start', asyncHandler(async (req, res) => {
  const count = Math.min(Math.max(Number(req.body?.count) || 20, 1), 100);
  const categoryId = Number(req.body?.categoryId) || undefined;
  const all = await prisma.examQuestion.findMany({ where: { isActive: true, ...(categoryId ? { category_id: categoryId } : {}) }, select: { id: true, questionText: true, optionA: true, optionB: true, optionC: true, question_categories: { select: { id: true, name: true } } } });
  if (all.length < count) throw new HttpError(`题库题数不足，需要 ${count} 题`, 400);
  res.json({ categoryId: categoryId || null, questions: shuffle(all).slice(0, count).map(publicQuestion) });
}));
router.post('/practice/submit', asyncHandler(async (req, res) => {
  const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
  const ids = answers.map((a: any) => Number(a.questionId)).filter(Boolean);
  const questions = await prisma.examQuestion.findMany({ where: { id: { in: ids } }, select: { id: true, correctOption: true, explanation: true } });
  const answerMap = new Map(answers.map((a: any) => [Number(a.questionId), String(a.option || '').toUpperCase()]));
  const wrongQuestions = questions.filter(q => answerMap.get(q.id) !== q.correctOption);
  const results = await prisma.$transaction(wrongQuestions.map(q => prisma.wrongQuestion.upsert({
    where: { studentId_questionId: { studentId: req.user!.studentId, questionId: q.id } },
    create: { studentId: req.user!.studentId, questionId: q.id },
    update: { removedAt: null, consecutiveCorrectCount: 0 },
  })));
  res.json({ correctCount: questions.filter(q => answerMap.get(q.id) === q.correctOption).length, total: questions.length, results: questions.map(q => ({ questionId: q.id, isCorrect: answerMap.get(q.id) === q.correctOption, correctOption: q.correctOption, explanation: q.explanation })), updates: results.length });
}));

router.get('/exams', asyncHandler(async (_req, res) => { const now = new Date(); res.json(await prisma.exam.findMany({ where: { isActive: true, AND: [{ OR: [{ startDate: null }, { startDate: { lte: now } }] }, { OR: [{ endDate: null }, { endDate: { gte: now } }] }] }, orderBy: { startDate: 'asc' } })); }));
router.post('/exams/:id/start', asyncHandler(async (req, res) => {
  const exam = await prisma.exam.findUnique({ where: { id: Number(req.params.id) } }); if (!exam || !exam.isActive) throw new HttpError('考试不可用', 404);
  const all = await prisma.examQuestion.findMany({ where: { isActive: true }, select: { id: true, questionText: true, optionA: true, optionB: true, optionC: true, question_categories: { select: { id: true, name: true } } } }); if (all.length < exam.totalQuestions) throw new HttpError('题库题数不足', 400);
  const selected = shuffle(all).slice(0, exam.totalQuestions);
  // 次数校验与建卷放入同一事务，避免并发开考绕过 maxAttempts
  const attempt = await prisma.$transaction(async tx => {
    const completed = await tx.examAttempt.count({ where: { studentId: req.user!.studentId, examId: exam.id, status: 'COMPLETED' } });
    if (completed >= exam.maxAttempts) throw new HttpError('已达到考试次数限制', 403);
    return tx.examAttempt.create({ data: { studentId: req.user!.studentId, studentName: req.user!.name, examId: exam.id, questionIds: selected.map(q => q.id) } });
  });
  const categoryCount = new Set(selected.map(question => question.question_categories?.id).filter(Boolean)).size;
  res.json({ attemptId: attempt.id, startedAt: attempt.startedAt, exam: { id: exam.id, title: exam.title, durationMinutes: exam.durationMinutes, passingScore: exam.passingScore, questionBankTotal: all.length, questionCategoryCount: categoryCount }, questions: selected.map(publicQuestion) });
}));
router.post('/exams/attempts/:id/submit', asyncHandler(async (req, res) => {
  const attempt = await prisma.examAttempt.findFirst({ where: { id: Number(req.params.id), studentId: req.user!.studentId } });
  if (!attempt) throw new HttpError('考试记录不存在', 404);
  if (attempt.status === 'COMPLETED' || attempt.status === 'TIMED_OUT') throw new HttpError('试卷已提交', 409);

  const exam = await prisma.exam.findUniqueOrThrow({ where: { id: attempt.examId! } });
  const deadline = attempt.startedAt.getTime() + exam.durationMinutes * 60000;
  const ids = Array.isArray(attempt.questionIds) ? attempt.questionIds.map(Number) : [];
  const questions = await prisma.examQuestion.findMany({ where: { id: { in: ids } } });
  const answers = new Map<number, string>((Array.isArray(req.body?.answers) ? req.body.answers : []).map((answer: any) => [
    Number(answer.questionId),
    String(answer.option || '').toUpperCase(),
  ]));
  const questionOrder = new Map(ids.map((id, index) => [id, index]));
  const submittedAt = new Date();
  let score = 0;
  const results = questions.map(question => {
    const selectedOption = answers.get(question.id) || null;
    const isCorrect = selectedOption === question.correctOption;
    const pointsEarned = isCorrect ? question.points : 0;
    score += pointsEarned;
    return { attemptId: attempt.id, questionId: question.id, selectedOption, isCorrect, pointsEarned };
  });
  const totalScore = questions.reduce((sum, question) => sum + question.points, 0);
  const wrongQuestions = questions
    .filter(question => answers.get(question.id) !== question.correctOption)
    .sort((a, b) => (questionOrder.get(a.id) ?? 0) - (questionOrder.get(b.id) ?? 0));

  // 超时交卷记为 TIMED_OUT，且 passed 一律为 false（避免"超时但全对→通过"的不一致）
  const timedOut = submittedAt.getTime() > deadline;
  const passed = !timedOut && score >= exam.passingScore;

  await prisma.$transaction([
    prisma.examResult.createMany({ data: results }),
    prisma.examAttempt.update({
      where: { id: attempt.id },
      data: {
        status: timedOut ? 'TIMED_OUT' : 'COMPLETED',
        submittedAt,
        score,
        totalScore,
        passed,
        answers: Object.fromEntries(answers),
        durationSeconds: Math.floor((submittedAt.getTime() - attempt.startedAt.getTime()) / 1000),
      },
    }),
    ...wrongQuestions.map(question => prisma.wrongQuestion.upsert({
      where: { studentId_questionId: { studentId: req.user!.studentId, questionId: question.id } },
      create: { studentId: req.user!.studentId, questionId: question.id },
      update: { removedAt: null, consecutiveCorrectCount: 0 },
    })),
  ]);

  // 清理排行榜缓存：缓存键形如 leaderboard:<scope>:<top>，按前缀失效避免遗漏。
  const leaderboardKeys = await redis.keys('leaderboard:*');
  if (leaderboardKeys.length) await redis.del(...leaderboardKeys);
  res.json({
    score,
    totalScore,
    passed,
    correctCount: results.filter(result => result.isCorrect).length,
    total: results.length,
    timedOut,
    wrongQuestions: wrongQuestions.map(question => ({
      questionId: question.id,
      questionText: question.questionText,
      options: [
        { key: 'A', text: question.optionA },
        { key: 'B', text: question.optionB },
        { key: 'C', text: question.optionC },
      ],
      selectedOption: answers.get(question.id) || null,
      correctOption: question.correctOption,
      explanation: question.explanation,
    })),
  });
}));
router.post('/exams/attempts/:id/event', asyncHandler(async (req, res) => { const attempt = await prisma.examAttempt.findFirst({ where: { id: Number(req.params.id), studentId: req.user!.studentId, status: 'IN_PROGRESS' } }); if (!attempt) throw new HttpError('考试未进行中', 404); await prisma.examSuspiciousEvent.create({ data: { attemptId: attempt.id, studentId: req.user!.studentId, eventType: String(req.body?.eventType || 'UNKNOWN').slice(0, 64), payload: req.body?.payload || undefined } }); res.json({ success: true }); }));
router.get('/wrong-questions', asyncHandler(async (req, res) => { const keyword = String(req.query.keyword || ''); res.json(await prisma.wrongQuestion.findMany({ where: { studentId: req.user!.studentId, removedAt: null, question: keyword ? { questionText: { contains: keyword, mode: 'insensitive' } } : undefined }, orderBy: { createdAt: 'desc' }, include: { question: { select: { id: true, questionText: true, optionA: true, optionB: true, optionC: true, explanation: true } } } })); }));
router.post('/wrong-questions/:id/answer', asyncHandler(async (req, res) => {
  const wrong = await prisma.wrongQuestion.findFirst({
    where: { id: Number(req.params.id), studentId: req.user!.studentId, removedAt: null },
    include: { question: true },
  });
  if (!wrong) throw new HttpError('错题不存在', 404);

  const option = String(req.body?.option || '').toUpperCase();
  if (!choices.includes(option)) throw new HttpError('请选择有效答案', 400);

  const isCorrect = option === wrong.question.correctOption;
  const consecutiveCorrectCount = isCorrect ? wrong.consecutiveCorrectCount + 1 : 0;
  const removed = consecutiveCorrectCount >= 3;
  await prisma.wrongQuestion.update({
    where: { id: wrong.id },
    data: {
      consecutiveCorrectCount,
      removedAt: removed ? new Date() : null,
    },
  });

  res.json({
    isCorrect,
    correctOption: wrong.question.correctOption,
    explanation: wrong.question.explanation,
    consecutiveCorrectCount,
    remainingCorrectAnswers: Math.max(0, 3 - consecutiveCorrectCount),
    removed,
  });
}));
router.get('/leaderboard', asyncHandler(async (req, res) => { const scope = req.query.scope === 'week' ? 'week' : 'all'; const top = Math.min(Number(req.query.top) || Number(process.env.LEADERBOARD_TOP_N) || 100, 100); const cacheKey = `leaderboard:${scope}:${top}`; const cached = await redis.get(cacheKey); if (cached) return res.json(JSON.parse(cached)); const since = new Date(); since.setHours(0, 0, 0, 0); since.setDate(since.getDate() - ((since.getDay() + 6) % 7)); const attempts = await prisma.examAttempt.findMany({ where: { status: 'COMPLETED', ...(scope === 'week' ? { submittedAt: { gte: since } } : {}), studentId: { not: null } }, include: { student: true, results: { select: { isCorrect: true } } } }); const result = attempts.reduce((map, a) => { const id = a.studentId!; const item = map.get(id) || { studentNo: a.student!.studentNo, name: a.student!.name, photoUrl: a.student!.isPublicPhoto ? a.student!.photoUrl : null, total: 0, correct: 0, attempts: 0, passed: 0 }; item.total += a.results.length; item.correct += a.results.filter(r => r.isCorrect).length; item.attempts += 1; item.passed += a.passed ? 1 : 0; map.set(id, item); return map; }, new Map<number, any>()); const data = [...result.values()].map(x => ({ ...x, accuracy: x.total ? Math.round(x.correct * 10000 / x.total) / 100 : 0, passRate: Math.round(x.passed * 10000 / x.attempts) / 100 })).sort((a, b) => b.accuracy - a.accuracy || b.total - a.total).slice(0, top); await redis.set(cacheKey, JSON.stringify(data), 'EX', 300); res.json(data); }));

export default router;
