import { FormEvent, useState } from 'react';
import { ArrowRight, GraduationCap, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { studentApi } from './ExamStudent/api';

type LoginRole = 'student' | 'admin';

export default function ExamCenterLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [role, setRole] = useState<LoginRole>('student');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const switchRole = (next: LoginRole) => { setRole(next); setIdentifier(''); setPassword(''); setError(''); };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(''); setLoading(true);
    try {
      if (role === 'admin') {
        const result = await login({ identifier, password });
        if (result.user.role !== 'ADMIN') throw new Error('该账号没有题库管理权限');
        navigate('/admin', { replace: true });
      } else {
        const { data } = await studentApi.post('/exam-student/auth/login', { studentNo: identifier, password });
        localStorage.setItem('studentToken', data.token);
        localStorage.setItem('studentRefreshToken', data.refreshToken);
        navigate('/exam-student', { replace: true });
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.response?.data?.message || err.message || '登录失败，请检查账号和密码');
    } finally { setLoading(false); }
  };

  const isStudent = role === 'student';
  return <div className="relative min-h-screen overflow-hidden bg-[#07131f] px-4 py-16 text-white">
    <div className="pointer-events-none absolute inset-0 opacity-80 [background:radial-gradient(circle_at_12%_18%,rgba(62,172,207,.24),transparent_26%),radial-gradient(circle_at_84%_78%,rgba(245,126,66,.2),transparent_30%)]" />
    <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(121,205,235,.25)_1px,transparent_1px),linear-gradient(90deg,rgba(121,205,235,.25)_1px,transparent_1px)] [background-size:44px_44px]" />
    <main className="relative mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-cyan-100/15 bg-slate-950/55 shadow-2xl backdrop-blur md:grid-cols-[1.05fr_.95fr]">
      <section className="border-b border-white/10 p-8 md:border-b-0 md:border-r md:p-12">
        <p className="text-xs font-bold tracking-[.28em] text-cyan-300">QIFEI · EXAMINATION</p>
        <h1 className="mt-5 text-4xl font-black leading-tight md:text-5xl">考试中心<br /><span className="text-orange-300">统一登录入口</span></h1>
        <p className="mt-5 max-w-md leading-7 text-slate-300">学员进入模拟练习、正式考试和错题本；管理员进入题库维护、考试配置与答题追溯。</p>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 md:grid-cols-1">
          <div className="flex gap-4 rounded-2xl border border-cyan-300/15 bg-cyan-300/5 p-4"><GraduationCap className="mt-0.5 text-cyan-300" /><div><b>学员答题区</b><p className="mt-1 text-sm text-slate-400">学生 ID 登录，开始练习或参加考试。</p></div></div>
          <div className="flex gap-4 rounded-2xl border border-orange-300/15 bg-orange-300/5 p-4"><ShieldCheck className="mt-0.5 text-orange-300" /><div><b>题库管理后台</b><p className="mt-1 text-sm text-slate-400">管理员维护题目、学生与考试数据。</p></div></div>
        </div>
      </section>
      <section className="p-8 md:p-12">
        <div className="mb-8 flex rounded-xl border border-white/10 bg-white/5 p-1">
          <button onClick={() => switchRole('student')} className={`flex-1 rounded-lg py-2.5 text-sm font-bold transition ${isStudent ? 'bg-cyan-400 text-slate-950 shadow' : 'text-slate-400 hover:text-white'}`}>学员登录</button>
          <button onClick={() => switchRole('admin')} className={`flex-1 rounded-lg py-2.5 text-sm font-bold transition ${!isStudent ? 'bg-orange-300 text-slate-950 shadow' : 'text-slate-400 hover:text-white'}`}>管理员登录</button>
        </div>
        <div className="mb-7 flex items-center gap-3"><div className={`rounded-xl p-3 ${isStudent ? 'bg-cyan-300/15 text-cyan-300' : 'bg-orange-300/15 text-orange-300'}`}>{isStudent ? <GraduationCap /> : <ShieldCheck />}</div><div><h2 className="text-xl font-bold">{isStudent ? '学员身份验证' : '管理权限验证'}</h2><p className="mt-1 text-sm text-slate-400">{isStudent ? '请输入学生 ID 与固定密码' : '请输入管理员账号与密码'}</p></div></div>
        <form onSubmit={submit} className="space-y-5">
          <label className="block text-sm font-medium text-slate-300">{isStudent ? '学生 ID' : '管理员账号'}<span className="relative mt-2 block"><UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><input required autoComplete="username" value={identifier} onChange={e => setIdentifier(e.target.value)} placeholder={isStudent ? '请输入管理员分配的学生 ID' : '例如：admin'} className="w-full rounded-xl border border-white/10 bg-slate-900/70 py-3 pl-10 pr-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300" /></span></label>
          <label className="block text-sm font-medium text-slate-300">密码<span className="relative mt-2 block"><LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><input required type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-xl border border-white/10 bg-slate-900/70 py-3 pl-10 pr-3 text-white outline-none transition focus:border-cyan-300" /></span></label>
          {error && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{error}</p>}
          <button disabled={loading} className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 ${isStudent ? 'bg-cyan-300' : 'bg-orange-300'}`}>{loading ? '正在验证…' : `登录${isStudent ? '答题区' : '管理后台'}`}<ArrowRight className="h-4 w-4" /></button>
        </form>
        <button onClick={() => navigate('/courses')} className="mt-7 text-sm text-slate-400 transition hover:text-cyan-300">← 返回课程培训</button>
      </section>
    </main>
  </div>;
}
