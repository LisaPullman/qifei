import { LoaderCircle, Medal, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { studentApi } from './api';

const rankTone = ['bg-amber-100 text-amber-800', 'bg-slate-200 text-slate-700', 'bg-orange-100 text-orange-800'];

export default function Leaderboard() {
  const [scope, setScope] = useState<'all' | 'week'>('all');
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    studentApi.get('/exam-student/leaderboard', { params: { scope } })
      .then(response => setRows(response.data))
      .catch(() => setError('排行榜暂时无法加载，请稍后重试。'))
      .finally(() => setLoading(false));
  }, [scope]);

  return <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900"><div className="mx-auto max-w-4xl"><Link to="/exam-student" className="text-sm font-semibold text-sky-700">← 返回学习空间</Link><header className="mt-6 rounded-3xl bg-gradient-to-br from-slate-950 via-sky-950 to-slate-900 p-7 text-white shadow-xl"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-300 text-slate-950"><Trophy className="h-6 w-6" /></div><div><p className="text-xs font-bold tracking-[.2em] text-amber-200">QIFEI RANKING</p><h1 className="mt-1 text-3xl font-black">学员排行榜</h1></div></div><p className="mt-4 text-sm text-sky-100/80">按照答题正确率排序；正确率相同时，完成答题数更多的学员排名靠前。</p></header>
    <div className="mt-6 flex gap-2"><button onClick={() => setScope('all')} className={`rounded-full px-4 py-2 text-sm font-bold transition ${scope === 'all' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 shadow-sm'}`}>考试总榜</button><button onClick={() => setScope('week')} className={`rounded-full px-4 py-2 text-sm font-bold transition ${scope === 'week' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 shadow-sm'}`}>本周考试榜</button></div>
    <section className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-slate-50 text-xs font-black tracking-[.08em] text-slate-500"><tr><th className="px-5 py-4">名次</th><th className="px-5 py-4">学生 ID</th><th className="px-5 py-4">学生姓名</th><th className="px-5 py-4">学生照片</th><th className="px-5 py-4">正确率</th><th className="px-5 py-4">考试次数</th><th className="px-5 py-4">通过率</th></tr></thead><tbody>{rows.map((student, index) => <tr key={student.studentNo} className="border-t border-slate-100 transition hover:bg-sky-50/60"><td className="px-5 py-4"><span className={`grid h-8 w-8 place-items-center rounded-full text-xs font-black ${rankTone[index] || 'bg-slate-100 text-slate-600'}`}>{index < 3 ? <Medal className="h-4 w-4" /> : index + 1}</span></td><td className="px-5 py-4 font-mono font-bold text-sky-800">{student.studentNo}</td><td className="px-5 py-4 font-semibold">{student.name}</td><td className="px-5 py-4">{student.photoUrl ? <img className="h-11 w-11 rounded-full border-2 border-white object-cover shadow" src={student.photoUrl} alt={`${student.name} 的学生照片`} /> : <span className="grid h-11 w-11 place-items-center rounded-full bg-sky-100 font-bold text-sky-700">{student.name?.[0]}</span>}</td><td className="px-5 py-4"><b className="text-emerald-700">{student.accuracy}%</b></td><td className="px-5 py-4">{student.attempts}</td><td className="px-5 py-4">{student.passRate}%</td></tr>)}{!rows.length && <tr><td colSpan={7} className="px-5 py-12 text-center text-slate-500">{loading ? <span className="inline-flex items-center gap-2"><LoaderCircle className="h-5 w-5 animate-spin" />正在加载排行榜…</span> : error ? error : '当前榜单暂无完成考试的学员。'}</td></tr>}</tbody></table></div></section></div></main>;
}
