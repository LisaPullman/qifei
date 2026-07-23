import { execFileSync } from 'child_process';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import prisma from '../config/prisma';

type Question = { category: string; text: string; optionA: string; optionB: string; optionC: string; correctOption: 'A' | 'B' | 'C'; explanation: string | null };

const normalize = (value: string) => value.replace(/<!--.*?-->/gs, '').replace(/\*+/g, '').replace(/\s+/g, ' ').trim();

const extractQuestions = (markdown: string): Question[] => {
  const headings = [...markdown.matchAll(/^(\d+)\.\s+\*?\*?([^\n*].*?)\*?\*?$/gm)].map(match => ({ index: match.index!, name: normalize(match[2]) }));
  const markers = [...markdown.matchAll(/^\s*\\?\[([ABC])\\?\](\d+)[、.．]\s*(.*)$/gm)];

  return markers.flatMap((marker, index) => {
    const block = markdown.slice(marker.index! + marker[0].length, markers[index + 1]?.index ?? markdown.length);
    // DOCX formatting is inconsistent: some options are `A\\)`, a few have
    // duplicated labels, and one omits the C delimiter. Options are positional.
    const optionMatches = [...block.matchAll(/([ABC])(?:\\?[.、)]|(?=[\u4e00-\u9fff]))\s*/g)].slice(0, 3);
    const options = new Map<string, string>();
    optionMatches.forEach((option, optionIndex) => {
      const value = block.slice(option.index! + option[0].length, optionMatches[optionIndex + 1]?.index ?? block.length)
        .split(/(?:答案(?:解释|解析)?|解析)[：:]/)[0];
      options.set(['A', 'B', 'C'][optionIndex], normalize(value));
    });
    if (!options.get('A') || !options.get('B') || !options.get('C')) return [];
    const tail = optionMatches.length ? block.slice(optionMatches.at(-1)!.index! + optionMatches.at(-1)![0].length) : '';
    const imageMarkdown = [...block.matchAll(/!\[[^\]]*\]\((media\/[^)]+)\)[^{]*/g)].map(match => `![解析图片](${match[1]})`).join(' ');
    const explanation = normalize(`${imageMarkdown} ${tail.replace(/^.*?(?:答案(?:解释|解析)?|解析)[：:]/, '')}`) || null;
    const category = headings.filter(heading => heading.index < marker.index!).at(-1)?.name ?? '未分类';
    return [{ category, text: normalize(marker[3]), optionA: options.get('A')!, optionB: options.get('B')!, optionC: options.get('C')!, correctOption: marker[1] as 'A' | 'B' | 'C', explanation }];
  });
};

const main = async () => {
  const source = process.argv[2];
  if (!source) throw new Error('Usage: ts-node src/scripts/importQuestionBank.ts <question-bank.docx>');
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'qifei-question-bank-'));
  const markdownPath = path.join(tempDir, 'questions.md');
  const unpackedDir = path.join(tempDir, 'ooxml');
  execFileSync('pandoc', ['--track-changes=all', source, '-o', markdownPath]);
  // The supplied DOCX has invalid media CRC metadata. `unzip` still extracts
  // each image correctly, but exits with code 2; retain the extracted media.
  try { execFileSync('unzip', ['-q', source, '-d', unpackedDir]); } catch { /* verified extracted files are used below */ }
  const markdown = await fs.readFile(markdownPath, 'utf8');
  const questions = extractQuestions(markdown);
  if (!questions.length) throw new Error('No supported single-choice questions found');

  const imageDir = path.join(process.cwd(), 'uploads', 'exam-questions', 'v1.3');
  await fs.mkdir(imageDir, { recursive: true });
  const sourceMedia = path.join(unpackedDir, 'word', 'media');
  const images = await fs.readdir(sourceMedia).catch(() => [] as string[]);
  await Promise.all(images.filter(name => /\.(png|jpe?g|gif|webp)$/i.test(name)).map(name => fs.copyFile(path.join(sourceMedia, name), path.join(imageDir, name))));

  const db = prisma as any;
  if (process.argv.includes('--replace')) {
    await prisma.$transaction([
      prisma.examResult.deleteMany(),
      prisma.examSuspiciousEvent.deleteMany(),
      prisma.wrongQuestion.deleteMany(),
      prisma.examAttempt.deleteMany(),
      prisma.examQuestion.deleteMany(),
      db.question_categories.deleteMany(),
    ]);
  }
  // SQL backup restores may leave serial sequences behind the imported IDs.
  await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('exam_questions', 'id'), COALESCE((SELECT MAX(id) FROM exam_questions), 1), (SELECT COUNT(*) > 0 FROM exam_questions))`);
  const categoryIds = new Map<string, number>();
  for (const category of [...new Set(questions.map(question => question.category))]) {
    const record = await db.question_categories.upsert({ where: { name: `题库V1.3：${category}` }, update: { is_active: true }, create: { name: `题库V1.3：${category}`, description: '按等级内容分类的航空知识题库 V1.3', is_active: true } });
    categoryIds.set(category, record.id);
  }

  let created = 0;
  let skipped = 0;
  for (const question of questions) {
    const explanation = question.explanation?.replace(/media\/(image\d+\.(?:png|jpe?g|gif|webp))/gi, '/uploads/exam-questions/v1.3/$1') ?? null;
    const exists = process.argv.includes('--replace') ? null : await prisma.examQuestion.findFirst({ where: { questionText: question.text } });
    if (exists) { skipped += 1; continue; }
    await prisma.examQuestion.create({ data: { questionText: question.text, optionA: question.optionA, optionB: question.optionB, optionC: question.optionC, correctOption: question.correctOption, explanation, points: 10, isActive: true, category_id: categoryIds.get(question.category) } as any });
    created += 1;
  }
  console.log(JSON.stringify({ parsed: questions.length, created, skipped, categories: categoryIds.size, images: images.length }, null, 2));
};

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
