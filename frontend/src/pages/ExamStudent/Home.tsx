import { ArrowRight, BookOpenCheck, ClipboardPenLine, NotebookTabs, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { studentApi, studentLogout } from './api';

const studyModes = [
  { to: '/exam-student/practice', index: '01', title: '模拟刷题', description: '随机抽取 20 道题，即时查看答案和解析。', action: '开始练习', icon: BookOpenCheck, tone: 'from-cyan-300/20 to-sky-500/5 border-cyan-300/25 text-cyan-100' },
  { to: '/exam-student/exam', index: '02', title: '考试答题', description: '进入已发布考试，按时完成并获得正式成绩。', action: '选择考试', icon: ClipboardPenLine, tone: 'from-orange-300/20 to-amber-500/5 border-orange-300/25 text-orange-100' },
  { to: '/exam-student/wrong-questions', index: '03', title: '错题本', description: '针对薄弱知识点复习，连续答对三次后自动移出。', action: '复习错题', icon: NotebookTabs, tone: 'from-violet-300/20 to-indigo-500/5 border-violet-300/25 text-violet-100' },
];

type StudentSummary = {
  name: string;
  wrongQuestionCount: number;
  passRate: number;
};

export default function ExamStudentHome() {
  const [me, setMe] = useState<StudentSummary>();
  const navigate = useNavigate();

  useEffect(() => {
    studentApi.get('/exam-student/me').then(response => setMe(response.data)).catch(() => navigate('/exam-student/login', { replace: true }));
  }, [navigate]);

  const logout = () => { studentLogout(); navigate('/exam-student/login', { replace: true }); };

  if (!me) return <main className="grid min-h-screen place-items-center bg-[#07131f] text-cyan-100"><span className="animate-pulse text-sm tracking-[.2em]">正在载入学习空间…</span></main>;

  return <div className="exam-student-home min-h-screen bg-[#07131f] text-white">
    <header className="exam-student-home-header border-b border-white/10 bg-slate-950/70 px-5 py-4 backdrop-blur-md sm:px-8">
      <div className="mx-auto flex max-w-6xl items-center justify-between"><div><p className="text-[10px] font-bold tracking-[.25em] text-cyan-300">QIFEI · STUDENT DESK</p><b className="text-lg">学员答题区</b></div><div className="flex items-center gap-4 text-sm"><span className="hidden text-slate-300 sm:inline">{me.name}</span><button onClick={logout} className="rounded-lg border border-white/15 px-3 py-1.5 text-slate-300 transition hover:border-cyan-300/60 hover:text-cyan-100">退出登录</button></div></div>
    </header>
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <section className="exam-student-hero relative overflow-hidden rounded-[2rem] border border-cyan-100/15 bg-gradient-to-br from-slate-900 via-[#10263a] to-slate-950 p-7 shadow-2xl sm:p-10">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" />
        <div className="relative"><p className="text-sm font-semibold text-cyan-300">你好，{me.name}</p><h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">今天，从一次专注的练习起飞。</h1><p className="mt-4 max-w-xl leading-7 text-slate-300">选择一种学习模式，系统会为你保存练习成果与正式考试记录。</p><div className="mt-7 flex flex-wrap gap-3"><span className="rounded-full border border-cyan-300/25 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-100">待复习错题 <b className="ml-1 text-white">{me.wrongQuestionCount}</b> 题</span><span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200">考试通过率 <b className="ml-1 text-white">{me.passRate}%</b></span></div></div>
      </section>

      <section className="mt-10"><div className="mb-5 flex items-end justify-between"><div><p className="text-xs font-bold tracking-[.2em] text-cyan-300">CHOOSE A MODE</p><h2 className="mt-1 text-2xl font-bold">选择答题模式</h2></div><span className="hidden text-sm text-slate-400 sm:block">三种方式，按你的学习节奏开始</span></div><div className="grid gap-5 md:grid-cols-3">{studyModes.map(mode => { const Icon = mode.icon; const wrongCount = mode.title === '错题本' ? me.wrongQuestionCount : null; return <Link key={mode.to} to={mode.to} className={`exam-student-mode-card group relative overflow-hidden rounded-3xl border bg-gradient-to-br p-6 transition duration-300 hover:-translate-y-1 hover:shadow-2xl ${mode.tone}`}><span className="text-xs font-black tracking-[.2em] opacity-70">{mode.index}</span><div className="mt-10 flex items-start justify-between"><Icon className="h-9 w-9" strokeWidth={1.6} /><span className="rounded-full border border-current/20 px-2.5 py-1 text-xs font-bold">{wrongCount === null ? '进入' : `${wrongCount} 题`}</span></div><h3 className="mt-7 text-2xl font-bold text-white">{mode.title}</h3><p className="mt-2 min-h-12 text-sm leading-6 text-slate-300">{mode.description}</p><span className="mt-6 flex items-center gap-2 text-sm font-bold text-white">{mode.action}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span></Link>; })}</div></section>
      <Link className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 transition hover:text-cyan-100" to="/exam-student/leaderboard"><Trophy className="h-4 w-4" />查看排行榜 <ArrowRight className="h-4 w-4" /></Link>
    </main>
  </div>;
}
