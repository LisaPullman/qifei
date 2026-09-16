import { Calendar, MapPin, Plus, KeyRound, Settings, Target, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { useEventMeta } from '../../hooks/useEventRegistration';
import { useCountdown } from '../../hooks/useCountdown';

/**
 * 参赛单位报名 CTA 横幅（嵌入 /competitions「赛事报名」tab 顶部，spec 10.1/10.4）。
 * Apple 风格：磨砂玻璃 hero 卡片、大圆角、克制的青蓝环境光、悬停上浮。
 * 无 OPEN 赛事时整体降级为提示条；CLOSED 时提示已截止但仍保留「已有 ID 登录」。
 * 手机端：元信息与入口卡片自动堆叠为单列。
 */
const EventRegistrationCTA = () => {
  const navigate = useNavigate();
  const { meta, loading } = useEventMeta();
  const countdown = useCountdown(meta?.endDate);

  if (loading) {
    return <div className="mb-10 h-48 rounded-[28px] bg-white/5 animate-pulse" aria-hidden="true" />;
  }

  if (!meta) {
    return (
      <div className="mb-10 event-card px-8 py-10 text-center text-gray-400 event-rise">
        <Target className="w-8 h-8 mx-auto mb-3 text-gray-500" />
        参赛单位报名 —— 暂无报名中的赛事，敬请期待
      </div>
    );
  }

  const isClosed = meta.status === 'CLOSED' || countdown.expired;

  const entries = [
    !isClosed && {
      key: 'create',
      icon: <Plus className="w-5 h-5 text-white" />,
      gradient: 'linear-gradient(135deg,#22b8f0,#4f7cf7)',
      glow: 'rgba(56,150,250,0.35)',
      title: '新建参赛单位',
      desc: '创建单位并获取 6 位 ID',
      to: '/event-registration/create',
    },
    {
      key: 'login',
      icon: <KeyRound className="w-5 h-5 text-white" />,
      gradient: 'linear-gradient(135deg,#7a5cf0,#b45cf0)',
      glow: 'rgba(150,105,250,0.35)',
      title: '已有 ID 登录',
      desc: '输入 6 位 ID 进入编辑页',
      to: '/event-registration/login',
    },
    {
      key: 'admin',
      icon: <Settings className="w-5 h-5 text-white/90" />,
      gradient: 'linear-gradient(135deg,rgba(255,255,255,0.28),rgba(255,255,255,0.12))',
      glow: 'rgba(255,255,255,0.18)',
      title: '后台管理',
      desc: '审核 · 检索 · 导出',
      to: '/admin-login',
    },
  ].filter(Boolean) as Array<NonNullable<unknown> & {
    key: string; icon: JSX.Element; gradient: string; glow: string; title: string; desc: string; to: string;
  }>;

  return (
    <div
      className="mb-10 event-hero-banner event-rise"
      role="region"
      aria-label="参赛单位报名入口"
    >
      <div className="relative p-6 sm:p-8 lg:p-10">
        {/* 标题行 */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-6 sm:mb-7">
          <span
            className="event-icon-bubble w-12 h-12 rounded-[16px]"
            style={{ background: 'linear-gradient(135deg,#22b8f0,#4f7cf7 60%,#7a5cf0)', boxShadow: '0 8px 24px rgba(79,124,247,0.4), inset 0 1px 0 rgba(255,255,255,0.3)' }}
          >
            <Target className="w-6 h-6 text-white" />
          </span>
          <h2 className="event-headline text-[26px] sm:text-3xl text-white">参赛单位报名</h2>
          {isClosed ? (
            <span className="event-chip bg-slate-500/15 text-slate-300 border-slate-400/20">
              <span className="event-chip-dot" /> 报名已截止
            </span>
          ) : (
            <span className="event-chip bg-emerald-400/12 text-emerald-300 border-emerald-400/25">
              <span className="event-chip-dot" /> 报名中 · {countdown.text}
            </span>
          )}
        </div>

        {/* 元信息 */}
        <div className="grid gap-2.5 sm:gap-3 mb-8 sm:mb-10 text-sm sm:text-[15px]">
          <p className="flex items-center gap-2.5 text-white/85 font-medium">
            <Calendar className="w-4 h-4 text-cyan-300/90 shrink-0" />
            {meta.title}
          </p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-white/55 pl-7 sm:pl-[26px]">
            <span>报名 {new Date(meta.startDate).toLocaleDateString()} ~ {new Date(meta.endDate).toLocaleDateString()}</span>
            {!isClosed && <span className="text-amber-300/90">· {countdown.text}</span>}
            <span className="hidden sm:inline text-white/25">|</span>
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-cyan-300/80" />
              {meta.location} · 比赛 {new Date(meta.eventDate).toLocaleDateString()}
            </span>
          </p>
        </div>

        {/* 三个入口 */}
        <div className="grid sm:grid-cols-3 gap-3.5 sm:gap-4">
          {entries.map((entry, index) => (
            <button
              key={entry.key}
              onClick={() => navigate(entry.to)}
              className={`event-card-interactive group flex items-center gap-4 p-4 sm:p-5 text-left rounded-[20px] border border-white/10 bg-white/[0.05] event-rise event-rise-${index + 1}`}
              style={{ boxShadow: `0 6px 24px ${entry.glow.replace('0.35', '0.12').replace('0.18', '0.08')}` }}
            >
              <span className="event-icon-bubble" style={{ background: entry.gradient }}>
                {entry.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-white text-[15px]">{entry.title}</span>
                <span className="block text-[12.5px] text-white/45 mt-0.5 truncate">{entry.desc}</span>
              </span>
              <ChevronRight className="w-4 h-4 text-white/30 group-hover:text-white/70 transition-colors shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EventRegistrationCTA;
