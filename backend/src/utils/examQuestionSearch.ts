import { Prisma } from '@prisma/client';

export const normalizeExamQuestionKeyword = (value: unknown) => String(value || '').trim();

export const buildExamQuestionSearchWhere = (
  keyword: string
): Prisma.ExamQuestionWhereInput | undefined => {
  if (!keyword) return undefined;

  const textMatch: Prisma.StringFilter = {
    contains: keyword,
    mode: 'insensitive',
  };

  return {
    OR: [
      { questionText: textMatch },
      { optionA: textMatch },
      { optionB: textMatch },
      { optionC: textMatch },
      { explanation: textMatch },
      { question_categories: { is: { name: textMatch } } },
    ],
  };
};
