import assert from 'node:assert/strict';

import {
  buildExamQuestionSearchWhere,
  normalizeExamQuestionKeyword,
} from '../utils/examQuestionSearch';

const keyword = normalizeExamQuestionKeyword('  飞行安全  ');
assert.equal(keyword, '飞行安全');

const where = buildExamQuestionSearchWhere(keyword);
assert.ok(where?.OR);
assert.equal(where.OR.length, 6);
assert.deepEqual(where.OR, [
  { questionText: { contains: keyword, mode: 'insensitive' } },
  { optionA: { contains: keyword, mode: 'insensitive' } },
  { optionB: { contains: keyword, mode: 'insensitive' } },
  { optionC: { contains: keyword, mode: 'insensitive' } },
  { explanation: { contains: keyword, mode: 'insensitive' } },
  {
    question_categories: {
      is: { name: { contains: keyword, mode: 'insensitive' } },
    },
  },
]);

assert.equal(buildExamQuestionSearchWhere(normalizeExamQuestionKeyword('   ')), undefined);

console.log('题库关键词搜索测试通过');
