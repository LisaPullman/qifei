import { AlertCircle, ArrowLeft, CheckCircle2, CircleX, Clock3, LoaderCircle, NotebookTabs } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { studentApi } from './api';
import { Explanation } from './Practice';

type ExamSummary = {
  id: number;
  title: string;
  durationMinutes: number;
  totalQuestions: number;
  passingScore: number;
};

type ExamQuestion = {
  id: number;
  questionText: string;
  options: Array<{ key: string; text: string }>;
  category?: { id: number; name: string } | null;
};

type ExamSessionData = {
  attemptId: number;
  startedAt: string;
  exam: {
    id: number;
    title: string;
    durationMinutes: number;
    passingScore: number;
    questionBankTotal: number;
    questionCategoryCount: number;
  };
  questions: ExamQuestion[];
};

type ExamOutcome = {
  passed: boolean;
  score: number;
  totalScore: number;
  correctCount: number;
  total: number;
  wrongQuestions: Array<{
    questionId: number;
    questionText: string;
    options: Array<{ key: string; text: string }>;
    selectedOption: string | null;
    correctOption: string;
    explanation?: string | null;
  }>;
};

const getErrorMessage = (error: unknown, fallback: string) => {
  const responseError = error as { response?: { data?: { message?: string; error?: { message?: string } } } };
  return responseError.response?.data?.error?.message
    || responseError.response?.data?.message
    || fallback;
};

const ACTIVE_SESSION_KEY = 'exam-student-active-session';

type ActiveSessionState = {
  session: ExamSessionData;
  answers: Record<number, string>;
  deadline: number;
};

const loadActiveSession = (): ActiveSessionState | null => {
  try {
    const raw = window.sessionStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveSessionState;
    if (parsed?.session?.attemptId && parsed.deadline > Date.now()) return parsed;
    window.sessionStorage.removeItem(ACTIVE_SESSION_KEY);
    return null;
  } catch { return null; }
};

const saveActiveSession = (state: ActiveSessionState) => {
  try { window.sessionStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(state)); } catch { /* 忽略配额错误 */ }
};

const clearActiveSession = () => {
  try { window.sessionStorage.removeItem(ACTIVE_SESSION_KEY); } catch { /* 忽略 */ }
};

export default function ExamSession() {
  const restored = loadActiveSession();
  const [exams, setExams] = useState<ExamSummary[]>([]);
  const [session, setSession] = useState<ExamSessionData | undefined>(restored?.session);
  const [answers, setAnswers] = useState<Record<number, string>>(restored?.answers ?? {});
  const [deadline, setDeadline] = useState<number>(restored?.deadline ?? 0);
  const [seconds, setSeconds] = useState<number>(restored ? Math.max(0, Math.round((restored.deadline - Date.now()) / 1000)) : 0);
  const [outcome, setOutcome] = useState<ExamOutcome>();
  const [loading, setLoading] = useState(true);
  const [startingId, setStartingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    studentApi.get('/exam-student/exams')
      .then(response => setExams(response.data))
      .catch(requestError => setError(getErrorMessage(requestError, '考试列表加载失败，请稍后重试。')))
      .finally(() => setLoading(false));
  }, []);

  // 刷新页面后不丢答案：把进行中的考试、作答和截止时间写回 sessionStorage。
  useEffect(() => {
    if (session && !outcome) saveActiveSession({ session, answers, deadline });
  }, [answers, deadline, outcome, session]);

  // 用服务端 startedAt 推算的截止时间（与后端判分时间一致）做倒计时；
  // 基于 wall-clock 计算剩余时间，避免后台标签页定时器被节流导致"换标签页暂停计时"。
  useEffect(() => {
    if (!session || outcome || !deadline) return;
    const tick = () => setSeconds(Math.max(0, Math.round((deadline - Date.now()) / 1000)));
    tick();
    const onVisibilityChange = () => {
      tick();
      if (document.hidden) {
        void studentApi.post(`/exam-student/exams/attempts/${session.attemptId}/event`, {
          eventType: 'VISIBILITY_HIDDEN',
        }).catch(() => undefined);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    const timerId = window.setInterval(tick, 1000);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.clearInterval(timerId);
    };
  }, [deadline, outcome, session]);

  const start = async (examId: number) => {
    setStartingId(examId);
    setError('');
    try {
      const response = await studentApi.post(`/exam-student/exams/${examId}/start`);
      const nextSession = response.data as ExamSessionData;
      if (!Array.isArray(nextSession.questions) || nextSession.questions.length === 0) {
        throw new Error('EMPTY_QUESTION_SET');
      }
      const examDeadline = new Date(nextSession.startedAt).getTime() + nextSession.exam.durationMinutes * 60 * 1000;
      setSession(nextSession);
      setAnswers({});
      setDeadline(examDeadline);
      setSeconds(Math.max(0, Math.round((examDeadline - Date.now()) / 1000)));
      await document.documentElement.requestFullscreen?.().catch(() => undefined);
    } catch (requestError) {
      const fallback = requestError instanceof Error && requestError.message === 'EMPTY_QUESTION_SET'
        ? '本场考试未抽取到题目，请检查题库和考试配置。'
        : '考试题目加载失败，请稍后重试。';
      setError(getErrorMessage(requestError, fallback));
    } finally {
      setStartingId(null);
    }
  };

  const submit = useCallback(async () => {
    if (!session || outcome || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const response = await studentApi.post(`/exam-student/exams/attempts/${session.attemptId}/submit`, {
        answers: Object.entries(answers).map(([questionId, option]) => ({ questionId, option })),
      });
      clearActiveSession();
      setOutcome(response.data);
      await document.exitFullscreen?.().catch(() => undefined);
    } catch (requestError) {
      setError(getErrorMessage(requestError, '交卷失败，请稍后重试。'));
    } finally {
      setSubmitting(false);
    }
  }, [answers, outcome, session, submitting]);

  useEffect(() => {
    if (session && seconds === 0 && !outcome && !submitting) void submit();
  }, [outcome, seconds, session, submit, submitting]);

  if (!session) {
    return <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900">
      <div className="mx-auto max-w-3xl">
        <Link to="/exam-student" className="inline-flex items-center gap-1 text-sm font-semibold text-sky-700 hover:text-sky-900"><ArrowLeft className="h-4 w-4" />返回学习空间</Link>
        <header className="mt-6 rounded-3xl bg-slate-950 p-7 text-white shadow-xl">
          <p className="text-xs font-bold tracking-[.2em] text-cyan-300">FORMAL EXAM</p>
          <h1 className="mt-2 text-3xl font-black">选择考试</h1>
          <p className="mt-2 text-sm leading-6 text-slate-300">考试开始后将从航空知识题库随机抽取题目。</p>
        </header>
        {error && <p role="alert" className="mt-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"><AlertCircle className="h-5 w-5 shrink-0" />{error}</p>}
        {loading && <p className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500"><LoaderCircle className="h-5 w-5 animate-spin" />正在加载考试…</p>}
        {!loading && exams.length === 0 && <p className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">当前没有可参加的考试。</p>}
        {!loading && <div className="mt-6 grid gap-4">{exams.map(exam => <button key={exam.id} type="button" disabled={startingId !== null} onClick={() => void start(exam.id)} className="rounded-2xl border border-slate-200 bg-white p-5 text-left text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md disabled:cursor-wait disabled:opacity-60">
          <div className="flex items-start justify-between gap-4"><div><h2 className="text-lg font-black">{exam.title}</h2><p className="mt-2 text-sm text-slate-600">{exam.durationMinutes} 分钟 · {exam.totalQuestions} 题 · {exam.passingScore} 分及格</p><p className="mt-2 text-xs font-semibold text-sky-700">从 V1.3 航空知识题库全部分类随机组卷</p></div>{startingId === exam.id && <LoaderCircle className="h-5 w-5 animate-spin text-sky-600" />}</div>
        </button>)}</div>}
      </div>
    </main>;
  }

  if (outcome) {
    return <main className="min-h-screen bg-slate-50 px-5 py-12 text-slate-900">
      <div className="mx-auto max-w-3xl">
        <section className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl">
          <div className={`mx-auto grid h-14 w-14 place-items-center rounded-2xl ${outcome.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{outcome.passed ? <CheckCircle2 className="h-7 w-7" /> : <CircleX className="h-7 w-7" />}</div>
          <h1 className="mt-5 text-3xl font-black">{outcome.passed ? '恭喜通过！' : '本次未通过'}</h1>
          <p className="mt-4 text-slate-600">得分 <b className="text-slate-950">{outcome.score} / {outcome.totalScore}</b>，答对 <b className="text-slate-950">{outcome.correctCount} / {outcome.total}</b> 题。</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3"><button type="button" onClick={() => navigate('/exam-student')} className="rounded-xl bg-sky-600 px-5 py-3 font-bold text-white hover:bg-sky-700">返回学习空间</button>{outcome.wrongQuestions.length > 0 && <Link to="/exam-student/wrong-questions" className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-5 py-3 font-bold text-sky-800 hover:bg-sky-100"><NotebookTabs className="h-5 w-5" />进入错题本</Link>}</div>
        </section>

        {outcome.wrongQuestions.length === 0
          ? <section className="mt-6 rounded-3xl border border-emerald-200 bg-emerald-50 p-7 text-center"><CheckCircle2 className="mx-auto h-8 w-8 text-emerald-700" /><h2 className="mt-3 text-xl font-black text-emerald-900">本次全部答对</h2><p className="mt-2 text-sm text-emerald-800">没有需要回顾的错题。</p></section>
          : <section className="mt-8">
            <h2 className="text-2xl font-black">错题与答案解析</h2>
            <p className="mt-2 text-sm text-slate-600">以下 {outcome.wrongQuestions.length} 道题已自动加入错题本。</p>
            {outcome.wrongQuestions.map((question, index) => <article key={question.questionId} className="mt-5 rounded-2xl border border-rose-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-bold text-rose-700"><CircleX className="h-5 w-5" />错题 {index + 1}</div>
              <h3 className="mt-4 font-bold leading-7">{question.questionText}</h3>
              <div className="mt-4 grid gap-2">{question.options.map(option => {
                const isCorrect = option.key === question.correctOption;
                const isSelected = option.key === question.selectedOption;
                return <div key={option.key} className={`rounded-xl border px-4 py-3 text-sm ${isCorrect ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : isSelected ? 'border-rose-300 bg-rose-50 text-rose-900' : 'border-slate-200 text-slate-600'}`}><b>{option.key}.</b> {option.text}{isCorrect && <span className="ml-2 text-xs font-bold">正确答案</span>}{isSelected && !isCorrect && <span className="ml-2 text-xs font-bold">你的答案</span>}</div>;
              })}</div>
              {!question.selectedOption && <p className="mt-3 text-sm font-semibold text-rose-700">你的答案：未作答</p>}
              <div className="mt-5 border-t border-slate-100 pt-4"><p className="mb-2 text-xs font-black tracking-[.16em] text-sky-700">答案解析</p><Explanation content={question.explanation} /></div>
            </article>)}
          </section>}
      </div>
    </main>;
  }

  return <main onContextMenu={event => event.preventDefault()} onCopy={event => event.preventDefault()} onPaste={event => event.preventDefault()} className="min-h-screen select-none bg-slate-100 px-5 py-6 text-slate-900">
    <div className="mx-auto max-w-3xl">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/95 p-4 text-slate-900 shadow-sm backdrop-blur">
        <div><h1 className="font-black">{session.exam.title}</h1><p className="mt-1 text-xs font-semibold text-sky-700">已从 {session.exam.questionBankTotal} 道题、{session.exam.questionCategoryCount} 个分类抽取 {session.questions.length} 题</p></div>
        <div className="flex shrink-0 items-center gap-2 rounded-full bg-white px-3 py-2 font-mono font-black shadow-sm"><Clock3 className="h-4 w-4 text-amber-600" />{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</div>
      </header>
      {error && <p role="alert" className="mt-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"><AlertCircle className="h-5 w-5 shrink-0" />{error}</p>}
      {session.questions.map((question, index) => <section key={question.id} className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-xs font-bold text-sky-700"><span>第 {index + 1} 题</span><span className="rounded-full bg-sky-50 px-2 py-0.5">{question.category?.name?.replace('题库V1.3：', '') || '航空知识题库'}</span></div>
        <h2 className="font-bold leading-7">{question.questionText}</h2>
        <div className="mt-4 grid gap-3">{question.options.map(option => <label key={option.key} className={`cursor-pointer rounded-xl border p-3 text-sm text-slate-800 transition ${answers[question.id] === option.key ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-100' : 'border-slate-200 hover:border-sky-300 hover:bg-sky-50/50'}`}><input type="radio" name={`q${question.id}`} checked={answers[question.id] === option.key} onChange={() => setAnswers(current => ({ ...current, [question.id]: option.key }))} /> <span className="ml-2"><b>{option.key}.</b> {option.text}</span></label>)}</div>
      </section>)}
      <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl bg-white p-5 text-slate-900 shadow-sm"><p className="text-sm text-slate-500">已作答 <b className="text-slate-900">{Object.keys(answers).length}</b> / {session.questions.length} 题</p><button type="button" disabled={submitting} onClick={() => void submit()} className="rounded-xl bg-sky-600 px-6 py-3 font-bold text-white transition hover:bg-sky-700 disabled:opacity-60">{submitting ? '正在交卷…' : '交卷'}</button></div>
    </div>
  </main>;
}
