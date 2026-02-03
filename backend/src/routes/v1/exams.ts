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
};

const router = Router();

const normalizeName = (name: string) => name.trim().replace(/\s+/g, ' ');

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

    const questions = await prisma.$queryRaw<QuestionRow[]>`
      SELECT id, question_text, option_a, option_b, option_c
      FROM exam_questions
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
        questionIds,
      },
    });

    res.json({
      attemptId: attempt.id,
      startedAt: attempt.startedAt,
      questions: questions.map(q => ({
        id: q.id,
        question: q.question_text,
        options: [q.option_a, q.option_b, q.option_c],
      })),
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
      select: { id: true, correctOption: true },
    });

    let correctCount = 0;
    for (const q of questionRows) {
      if (answerMap.get(q.id) === q.correctOption) {
        correctCount += 1;
      }
    }

    const score = correctCount * 10;
    const passed = score >= 80;
    const submittedAt = new Date();
    const durationSeconds = Math.max(
      0,
      Math.floor((submittedAt.getTime() - attempt.startedAt.getTime()) / 1000)
    );

    await prisma.examAttempt.update({
      where: { id: attempt.id },
      data: {
        submittedAt,
        score,
        passed,
        answers: Object.fromEntries(answerMap.entries()),
        durationSeconds,
      },
    });

    res.json({
      attemptId: attempt.id,
      submittedAt,
      score,
      passed,
      correctCount,
      total: questionRows.length,
    });
  })
);

export default router;
