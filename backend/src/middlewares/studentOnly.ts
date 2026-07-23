import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import env from '../config/env';
import { HttpError } from '../utils/errors';

export const studentOnly = (req: Request, _res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return next(new HttpError('Unauthorized', 401));
  try {
    const payload = jwt.verify(token, env.examStudentJwtSecret) as { studentId: number; name: string; role: string; type: string };
    if (payload.role !== 'STUDENT' || payload.type !== 'exam-student') throw new Error('Invalid student token');
    req.user = { id: payload.studentId, studentId: payload.studentId, name: payload.name, role: 'STUDENT' };
    next();
  } catch {
    next(new HttpError('Unauthorized', 401));
  }
};
