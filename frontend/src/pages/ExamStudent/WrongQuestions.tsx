import { CheckCircle2, ChevronLeft, Search, Sparkles } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { studentApi } from './api';

export default function WrongQuestions() {
  const [rows, setRows] = useState<any[]>([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const load = useCallback(async (query = '') => {
    setLoading(true);
    try { const response = await studentApi.get('/exam-student/wrong-questions', { params: { keyword: query } }); setRows(response.data); }
    catch { setMessage('错题本暂时无法加载，请稍后重试。'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(''); }, [load]);

  const search = (event: FormEvent) => { event.preventDefault(); setMessage(''); void load(keyword); };
  const answer = async (id: number, option: string) => {
    try { const response = await studentApi.post(`/exam-student/wrong-questions/${id}/answer`, { option }); setMessage(response.data.isCorrect ? '回答正确，这道题已从错题本移出。' : `答案不正确，正确选项是 ${response.data.correctOption}。`); await load(); }
    catch { setMessage('提交答案失败，请稍后重试。'); }
  };

  const showEmpty = !loading && rows.length === 0;
  return <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900"><div className="mx-auto max-w-3xl"><Link to="/exam-student" className="inline-flex items-center gap-1 text-sm font-semibold text-sky-700 hover:text-sky-900"><ChevronLeft className="h-4 w-4" />返回学习空间</Link><header className="mt-6 rounded-3xl bg-slate-950 p-7 text-white shadow-xl"><p className="text-xs font-bold tracking-[.2em] text-cyan-300">REVIEW STATION</p><h1 className="mt-2 text-3xl font-black">错题本</h1><p className="mt-2 text-sm leading-6 text-slate-300">逐题复习薄弱知识点，答对一次即可完成归档。</p></header>
    <form onSubmit={search} className="mt-6 flex gap-2"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={keyword} onChange={event => setKeyword(event.target.value)} placeholder="按题干关键词搜索" className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-3 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100" /></div><button className="rounded-xl bg-slate-900 px-5 font-semibold text-white transition hover:bg-slate-700">搜索</button></form>
    {message && <p role="status" className="mt-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">{message}</p>}
    {loading && <p className="mt-8 text-center text-sm text-slate-500">正在加载错题本…</p>}
    {showEmpty && <section role="status" className="mt-7 overflow-hidden rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-100 text-emerald-600"><CheckCircle2 className="h-7 w-7" /></div><h2 className="mt-5 text-xl font-bold">{keyword ? '没有找到匹配的错题' : '当前没有待复习错题'}</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{keyword ? '换个关键词试试，或清空搜索条件查看全部错题。' : '做得很好！继续完成模拟练习，系统会自动整理需要复习的题目。'}</p>{!keyword && <Link to="/exam-student/practice" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"><Sparkles className="h-4 w-4" />开始模拟刷题</Link>}</section>}
    {!loading && rows.map((wrong, index) => <section key={wrong.id} className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><p className="text-xs font-bold tracking-[.16em] text-sky-600">错题 {index + 1}</p><h2 className="mt-3 text-lg font-bold leading-7">{wrong.question.questionText}</h2><div className="mt-5 grid gap-2">{['A', 'B', 'C'].map(option => <button key={option} onClick={() => answer(wrong.id, option)} className="rounded-xl border border-slate-200 px-4 py-3 text-left text-sm transition hover:border-sky-400 hover:bg-sky-50">{option}. {wrong.question[`option${option}`]}</button>)}</div></section>)}</div></main>;
}
