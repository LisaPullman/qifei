import { Router } from 'express';

import prisma from '../../config/prisma';
import { asyncHandler } from '../../utils/asyncHandler';
import { HttpError } from '../../utils/errors';

type QuestionRow = {
  id: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  points: number | null;
};

const router = Router();

const normalizeName = (name: string) => name.trim().replace(/\s+/g, ' ');
const DEFAULT_POINTS_PER_QUESTION = 10;
const ASFC_EXAM_TITLE = 'ASFC飞行学员理论知识考核';
const ASFC_EXAM_DESCRIPTION = '基于官方题库随机抽取10题，每题10分，80分及格。';
const ASFC_EXAM_INSTRUCTIONS = [
  '输入姓名后开始答题',
  '随机抽取10道选择题',
  '每题10分，满分100分',
  '80分及格',
  '每题单独页面，左右滑动可切换',
];

const ensureAsfcExam = async () => {
  const existingExam = await prisma.exam.findFirst({
    where: { title: ASFC_EXAM_TITLE },
  });

  if (existingExam) {
    return existingExam;
  }

  return prisma.exam.create({
    data: {
      title: ASFC_EXAM_TITLE,
      description: ASFC_EXAM_DESCRIPTION,
      totalQuestions: 10,
      durationMinutes: 30,
      passingScore: 80,
      maxAttempts: 1,
      isActive: true,
    },
  });
};

router.post(
  '/asfc/start',
  asyncHandler(async (req, res) => {
    const rawName = typeof req.body?.name === 'string' ? req.body.name : '';
    const studentName = normalizeName(rawName);
    if (!studentName) {
      throw new HttpError('Name is required', 400);
    }
    if (studentName.length > 100) {
      throw new HttpError('Name is too long', 400);
    }

    const exam = await ensureAsfcExam();

    const questions = await prisma.$queryRaw<QuestionRow[]>`
      SELECT id, question_text, option_a, option_b, option_c, points
      FROM exam_questions
      WHERE is_active = true
      ORDER BY RANDOM()
      LIMIT 10
    `;

    if (questions.length < 10) {
      throw new HttpError('Not enough questions in the question bank', 500);
    }

    const questionIds = questions.map(q => q.id);

    const attempt = await prisma.examAttempt.create({
      data: {
        studentName,
        examId: exam.id,
        questionIds,
      },
    });

    res.json({
      attemptId: attempt.id,
      startedAt: attempt.startedAt,
      exam: {
        id: exam.id,
        title: exam.title,
        description: exam.description ?? ASFC_EXAM_DESCRIPTION,
        questionCount: exam.totalQuestions,
        passingScore: exam.passingScore,
        totalScore: exam.totalQuestions * DEFAULT_POINTS_PER_QUESTION,
        instructions: ASFC_EXAM_INSTRUCTIONS,
      },
      questions: questions.map(q => ({
        id: q.id,
        question: q.question_text,
        options: [q.option_a, q.option_b, q.option_c],
        points: q.points ?? DEFAULT_POINTS_PER_QUESTION,
      })),
    });
  })
);

router.get(
  '/asfc/meta',
  asyncHandler(async (_req, res) => {
    const exam = await ensureAsfcExam();
    res.json({
      id: exam.id,
      title: exam.title,
      description: exam.description ?? ASFC_EXAM_DESCRIPTION,
      questionCount: exam.totalQuestions,
      passingScore: exam.passingScore,
      totalScore: exam.totalQuestions * DEFAULT_POINTS_PER_QUESTION,
      instructions: ASFC_EXAM_INSTRUCTIONS,
    });
  })
);

router.post(
  '/asfc/submit',
  asyncHandler(async (req, res) => {
    const attemptId = Number(req.body?.attemptId);
    const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
    if (!attemptId || Number.isNaN(attemptId)) {
      throw new HttpError('attemptId is required', 400);
    }

    const attempt = await prisma.examAttempt.findUnique({
      where: { id: attemptId },
    });
    if (!attempt) {
      throw new HttpError('Attempt not found', 404);
    }
    if (attempt.submittedAt) {
      throw new HttpError('Attempt already submitted', 400);
    }

    const questionIds = Array.isArray(attempt.questionIds)
      ? attempt.questionIds.map(id => Number(id)).filter(id => !Number.isNaN(id))
      : [];
    if (questionIds.length === 0) {
      throw new HttpError('Attempt has no questions', 400);
    }

    const answerMap = new Map<number, string>();
    for (const item of answers) {
      const qid = Number(item?.questionId);
      const option = typeof item?.option === 'string' ? item.option.toUpperCase() : '';
      if (!Number.isNaN(qid) && ['A', 'B', 'C'].includes(option)) {
        answerMap.set(qid, option);
      }
    }

    const questionRows = await prisma.examQuestion.findMany({
      where: { id: { in: questionIds } },
      select: { id: true, correctOption: true, points: true },
    });

    let correctCount = 0;
    let score = 0;
    let totalScore = 0;
    const resultsData = questionRows.map(q => {
      const selectedOption = answerMap.get(q.id) ?? null;
      const basePoints = q.points && q.points > 0 ? q.points : DEFAULT_POINTS_PER_QUESTION;
      const isCorrect = selectedOption === q.correctOption;
      if (isCorrect) {
        correctCount += 1;
        score += basePoints;
      }
      totalScore += basePoints;
      return {
        questionId: q.id,
        selectedOption,
        isCorrect,
        pointsEarned: isCorrect ? basePoints : 0,
      };
    });

    const passed = score >= 80;
    const submittedAt = new Date();
    const durationSeconds = Math.max(
      0,
      Math.floor((submittedAt.getTime() - attempt.startedAt.getTime()) / 1000)
    );

    await prisma.$transaction([
      prisma.examResult.deleteMany({ where: { attemptId: attempt.id } }),
      prisma.examResult.createMany({
        data: resultsData.map(item => ({
          attemptId: attempt.id,
          questionId: item.questionId,
          selectedOption: item.selectedOption,
          isCorrect: item.isCorrect,
          pointsEarned: item.pointsEarned,
        })),
      }),
      prisma.examAttempt.update({
        where: { id: attempt.id },
        data: {
          submittedAt,
          score,
          totalScore,
          passed,
          answers: Object.fromEntries(answerMap.entries()),
          durationSeconds,
          status: 'COMPLETED',
        },
      }),
    ]);

    res.json({
      attemptId: attempt.id,
      submittedAt,
      score,
      passed,
      correctCount,
      total: questionRows.length,
      totalScore,
    });
  })
);

router.get(
  '/asfc/attempts/:attemptId/wrong',
  asyncHandler(async (req, res) => {
    const attemptId = Number(req.params.attemptId);
    if (!attemptId || Number.isNaN(attemptId)) {
      throw new HttpError('attemptId is required', 400);
    }

    const attempt = await prisma.examAttempt.findUnique({
      where: { id: attemptId },
      select: {
        id: true,
        submittedAt: true,
        questionIds: true,
        results: {
          where: { isCorrect: false },
          include: {
            question: true,
          },
        },
      },
    });

    if (!attempt) {
      throw new HttpError('Attempt not found', 404);
    }
    if (!attempt.submittedAt) {
      throw new HttpError('Attempt not submitted', 400);
    }

    const questionOrder = new Map<number, number>();
    const questionIds = Array.isArray(attempt.questionIds)
      ? attempt.questionIds.map(id => Number(id)).filter(id => !Number.isNaN(id))
      : [];
    questionIds.forEach((id, index) => questionOrder.set(id, index));

    const wrongQuestions = attempt.results
      .slice()
      .sort((a, b) => (questionOrder.get(a.questionId) ?? 0) - (questionOrder.get(b.questionId) ?? 0))
      .map(item => ({
        id: item.question.id,
        question: item.question.questionText,
        options: [item.question.optionA, item.question.optionB, item.question.optionC],
        selectedOption: item.selectedOption,
        correctOption: item.question.correctOption,
        explanation: item.question.explanation ?? null,
      }));

    res.json({
      attemptId: attempt.id,
      totalWrong: wrongQuestions.length,
      questions: wrongQuestions,
    });
  })
);

export default router;
