import { Request } from 'express';
import prisma from '../config/prisma';
import { HttpError } from '../utils/errors';

/**
 * Extended Request interface with student ownership data
 */
export interface StudentOwnershipRequest extends Request {
  studentId?: number;
}

/**
 * Verify that the authenticated user owns the specified student
 * This middleware ensures parents can only access their own children's data
 */
export const requireStudentOwnership = async (
  req: StudentOwnershipRequest,
  res: unknown,
  next: (err?: unknown) => void
) => {
  try {
    const userId = req.user?.id;
    const studentId = Number(req.params.studentId || req.body.studentId || req.query.studentId);

    if (!userId) {
      throw new HttpError('Authentication required', 401);
    }

    if (!studentId) {
      throw new HttpError('Student ID is required', 400);
    }

    // Check if the student belongs to the authenticated user
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { parentId: true }
    });

    if (!student) {
      throw new HttpError('Student not found', 404);
    }

    if (student.parentId !== userId) {
      throw new HttpError('Access denied: You do not have permission to access this student\'s data', 403);
    }

    // Attach validated studentId to request for use in route handlers
    req.studentId = studentId;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Validate score is within acceptable range (0-100 or based on challenge passing score)
 */
export const validateScore = (score: unknown, challengeId?: number): number => {
  const numScore = Number(score);

  if (isNaN(numScore)) {
    throw new HttpError('Score must be a number', 400);
  }

  if (numScore < 0 || numScore > 100) {
    throw new HttpError('Score must be between 0 and 100', 400);
  }

  // If challengeId is provided, optionally validate against challenge's passing score
  if (challengeId) {
    // This could be extended to check against the challenge's passingScore
    // For now, we just ensure the score is in valid range
  }

  return numScore;
};
