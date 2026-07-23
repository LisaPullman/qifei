import { CheckCircle2, CircleX, RotateCcw } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { studentApi } from './api';

type Category = { id: number; name: string; questionCount: number };

export function Explanation({ content }: { content?: string | null }) {
  if (!content?.trim()) return <p className="text-sm text-slate-500">本题暂未提供文字解析。</p>;
  const imagePattern = /!\[[^\]]*\]\((\/uploads\/[^)\s]+)\)(?:\{[^}]*\})?/g;
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = imagePattern.exec(content)) !== null) {
    const text = content.slice(cursor, match.index).trim();
    if (text) nodes.push(<p key={`text-${cursor}`} className="whitespace-pre-wrap leading-7">{text}</p>);
    nodes.push(<img key={`image-${match.index}`} src={match[1]} alt="题目解析示意图" className="my-3 max-h-80 max-w-full rounded-xl border border-slate-200 bg-white object-contain p-2" loading="lazy" />);
    cursor = imagePattern.lastIndex;
  }
  const tail = content.slice(cursor).trim();
  if (tail) nodes.push(<p key="tail" className="whitespace-pre-wrap leading-7">{tail}</p>);
  return <div className="space-y-2 text-sm text-slate-700">{nodes}</div>;
}

export default function Practice() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<any>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const start = useCallback(async (nextCategoryId: number | null = null) => {
    setLoading(true); setError(''); setResult(undefined); setAnswers({}); setCategoryId(nextCategoryId);
    const category = categories.find(item => item.id === nextCategoryId);
    const count = category ? Math.min(20, category.questionCount) : 20;
    try { const response = await studentApi.post('/exam-student/practice/start', { categoryId: nextCategoryId, count }); setQuestions(response.data.questions); }
    catch { setError('组卷失败，请稍后重试。'); setQuestions([]); }
    finally { setLoading(false); }
  }, [categories]);

  useEffect(() => {
    studentApi.get('/exam-student/question-categories').then(response => {
      setCategories(response.data);
      return studentApi.post('/exam-student/practice/start', { count: 20 });
    }).then(response => setQuestions(response.data.questions)).catch(() => setError('组卷失败，请刷新页面重试。')).finally(() => setLoading(false));
  }, []);

  const submit = async () => {
    if (submitting || !questions.length) return;
    setSubmitting(true); setError('');
    try {
      const response = await studentApi.post('/exam-student/practice/submit', { answers: Object.entries(answers).map(([questionId, option]) => ({ questionId, option })) });
      setResult(response.data);
    } catch { setError('提交失败，请稍后重试。'); }
    finally { setSubmitting(false); }
  };
  const selectedCategory = categories.find(item => item.id === categoryId);

  return <main className="min-h-screen bg-slate-50 px-5 py-7 text-slate-900"><div className="mx-auto max-w-3xl"><Link to="/exam-student" className="text-sm font-semibold text-sky-700">← 返回学习空间</Link><header className="mt-5 rounded-3xl bg-slate-950 p-7 text-white"><p className="text-xs font-bold tracking-[.2em] text-cyan-300">PRACTICE LAB</p><h1 className="mt-2 text-3xl font-black">模拟刷题</h1><p className="mt-2 text-sm text-slate-300">从 V1.3 航空知识题库随机取题；可按知识分类专项练习。</p></header>
    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-4"><p className="mb-3 text-sm font-bold">选择练习范围</p><div className="flex flex-wrap gap-2"><button onClick={() => void start(null)} className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${categoryId === null ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>全部分类 · {categories.reduce((sum, category) => sum + category.questionCount, 0)} 题</button>{categories.map(category => <button key={category.id} onClick={() => void start(category.id)} className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${categoryId === category.id ? 'bg-sky-600 text-white' : 'bg-sky-50 text-sky-800 hover:bg-sky-100'}`}>{category.name.replace('题库V1.3：', '')} · {category.questionCount} 题</button>)}</div>{selectedCategory && selectedCategory.questionCount < 20 && <p className="mt-3 text-xs text-amber-700">该分类共 {selectedCategory.questionCount} 题，将按全部题目进行专项练习。</p>}</section>
    {loading && <p className="py-10 text-center text-sm text-slate-500">正在从题库组卷…</p>}
    {error && !loading && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}{!questions.length && <button onClick={() => void start(categoryId)} className="ml-3 font-bold underline">重试</button>}</p>}
    {!loading && questions.map((question, index) => <section key={question.id} className="mt-5 rounded-2xl bg-white p-5 shadow-sm"><div className="flex items-center gap-2 text-xs font-bold text-sky-700"><span>第 {index + 1} 题</span>{question.category && <span className="rounded-full bg-sky-50 px-2 py-0.5 text-sky-700">{question.category.name.replace('题库V1.3：', '')}</span>}</div><b className="mt-3 block leading-7">{question.questionText}</b>{question.options.map((option: any) => <label key={option.key} className="mt-3 block cursor-pointer rounded-xl border border-slate-200 p-3 transition hover:border-sky-400 hover:bg-sky-50"><input type="radio" name={`q${question.id}`} checked={answers[question.id] === option.key} onChange={() => setAnswers(current => ({ ...current, [question.id]: option.key }))} />　{option.key}. {option.text}</label>)}</section>)}
    {!loading && <button onClick={submit} disabled={submitting || !questions.length || Boolean(result)} className="mt-6 rounded-xl bg-sky-600 px-6 py-3 font-bold text-white transition hover:bg-sky-700 disabled:opacity-50">{submitting ? '提交中…' : '提交并查看解析'}</button>}{result && <section className="mt-5 rounded-2xl border border-sky-200 bg-sky-50 p-5"><b>本次答对 {result.correctCount} / {result.total} 题</b><p className="mt-1 text-sm text-sky-800">答错的题目已自动加入错题本。下方可查看每题答案与解析。</p><button onClick={() => void start(categoryId)} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-sky-800"><RotateCcw className="h-4 w-4" />再来一组</button></section>}
    {result && <section className="mt-7"><h2 className="text-xl font-black">逐题解析</h2><p className="mt-1 text-sm text-slate-500">正确答案、你的作答及题目解析如下。</p>{questions.map((question, index) => { const detail = result.results?.find((item: any) => item.questionId === question.id); if (!detail) return null; const selected = answers[question.id] || '未作答'; return <article key={question.id} className={`mt-4 rounded-2xl border bg-white p-5 shadow-sm ${detail.isCorrect ? 'border-emerald-200' : 'border-rose-200'}`}><div className="flex items-center gap-2 text-sm font-bold"><span className={`grid h-6 w-6 place-items-center rounded-full ${detail.isCorrect ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{detail.isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <CircleX className="h-4 w-4" />}</span><span>{detail.isCorrect ? '回答正确' : '需要复习'} · 第 {index + 1} 题</span></div><p className="mt-4 font-bold leading-7">{question.questionText}</p><div className="mt-4 flex flex-wrap gap-2 text-sm"><span className="rounded-full bg-slate-100 px-3 py-1.5">你的答案：<b>{selected}</b></span><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-800">正确答案：<b>{detail.correctOption}</b></span></div><div className="mt-5 border-t border-slate-100 pt-4"><p className="mb-2 text-xs font-black tracking-[.16em] text-sky-700">答案解析</p><Explanation content={detail.explanation} /></div></article>; })}</section>}</div></main>;
}
