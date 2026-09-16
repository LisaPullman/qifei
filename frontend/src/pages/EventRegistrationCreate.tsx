import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, PartyPopper, Camera } from 'lucide-react';

import IdCodeHighlight from '../components/event/IdCodeHighlight';
import { createEventTeam } from '../services/eventApi';

/**
 * 新建参赛单位（spec 10.5）。
 * Apple 风格：居中磨砂卡片表单、48px 输入、渐变胶囊主按钮；
 * 成功页大字号展示 6 位 ID + 复制按钮。
 */
const EventRegistrationCreate = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', shortName: '', leaderName: '', leaderPhone: '', leaderEmail: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (form.fullName.trim().length < 4) return setError('参赛单位完整全称至少 4 个字');
    if (!form.leaderName.trim()) return setError('领队姓名必填');
    if (!/^1[3-9]\d{9}$/.test(form.leaderPhone.trim())) return setError('领队手机号格式不正确（中国大陆手机号）');
    if (form.leaderEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.leaderEmail)) return setError('邮箱格式不正确');

    setSubmitting(true);
    try {
      const result = await createEventTeam({
        fullName: form.fullName.trim(),
        shortName: form.shortName.trim() || undefined,
        leaderName: form.leaderName.trim(),
        leaderPhone: form.leaderPhone.trim(),
        leaderEmail: form.leaderEmail.trim() || undefined,
      });
      setCreatedCode(result.teamCode);
    } catch (err: any) {
      setError(err?.message || '创建失败，请稍后再试');
    } finally {
      setSubmitting(false);
    }
  };

  if (createdCode) {
    return (
      <div className="min-h-screen pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="event-card p-8 sm:p-12 text-center event-rise relative overflow-hidden">
            {/* 顶部环境光 */}
            <div
              className="absolute inset-x-0 -top-24 h-48 pointer-events-none"
              style={{ background: 'radial-gradient(60% 100% at 50% 0%, rgba(94,200,250,0.18) 0%, transparent 70%)' }}
            />
            <span
              className="event-icon-bubble w-16 h-16 rounded-[20px] mx-auto mb-5"
              style={{ background: 'linear-gradient(135deg,#34d399,#22b8f0)', boxShadow: '0 12px 32px rgba(52,211,153,0.35), inset 0 1px 0 rgba(255,255,255,0.3)' }}
            >
              <PartyPopper className="w-8 h-8 text-white" />
            </span>
            <h1 className="event-headline text-2xl sm:text-3xl text-white mb-2">参赛单位创建成功</h1>
            <p className="text-white/50 text-sm mb-8">您的参赛单位 ID</p>

            <div className="mb-3">
              <IdCodeHighlight code={createdCode} size="lg" />
            </div>
            <p className="text-xs text-white/35 mb-8 tracking-widest">PARTICIPATING TEAM ID</p>

            <div className="rounded-2xl bg-amber-400/10 border border-amber-400/25 px-5 py-4 text-sm text-amber-200/95 mb-9 text-left flex gap-3">
              <Camera className="w-5 h-5 shrink-0 mt-0.5" />
              <span>
                <strong className="block mb-0.5">请截图保存此 ID</strong>
                后续查询、修改、提交报名均需凭此 ID 进入；忘记 ID 需凭领队手机号重置。
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button onClick={() => navigate(`/event-registration/edit/${createdCode}`)} className="event-btn-primary w-full sm:w-auto">
                立即填写报名信息
              </button>
              <button onClick={() => navigate('/competitions')} className="event-btn-ghost w-full sm:w-auto">
                返回赛事中心
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-2xl">
        <Link to="/competitions" className="inline-flex items-center gap-2 text-white/45 hover:text-white/80 mb-6 text-sm transition-colors">
          <ArrowLeft className="w-4 h-4" /> 返回赛事中心
        </Link>

        <div className="event-card p-7 sm:p-10 event-rise">
          <h1 className="event-headline text-3xl sm:text-4xl mb-3">
            <span className="gradient-text">新建参赛单位</span>
          </h1>
          <p className="text-white/50 text-sm leading-relaxed mb-9">
            以学校 / 俱乐部 / 培训机构为单位报名。创建后获得 <span className="text-cyan-300/90 font-medium">6 位参赛单位 ID</span>，
            由领队统一管理学员报名。
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-[13px] font-medium text-white/70 mb-2.5">参赛单位完整全称 *</label>
              <textarea
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                rows={2}
                maxLength={120}
                placeholder="例如：南京市 XX 中学 / XX 航空模型俱乐部"
                className="event-input resize-none"
              />
              <p className="text-xs text-white/30 mt-2">用于秩序册 / 证书 / 存档，请填写正式全称（≥ 4 字）</p>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-white/70 mb-2.5">简称（选填）</label>
              <input
                type="text"
                value={form.shortName}
                onChange={(e) => setForm((p) => ({ ...p, shortName: e.target.value }))}
                maxLength={60}
                placeholder="例如：XX 中学"
                className="event-input"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[13px] font-medium text-white/70 mb-2.5">领队姓名 *</label>
                <input
                  type="text"
                  value={form.leaderName}
                  onChange={(e) => setForm((p) => ({ ...p, leaderName: e.target.value }))}
                  maxLength={40}
                  className="event-input"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-white/70 mb-2.5">领队手机号 *</label>
                <input
                  type="tel"
                  value={form.leaderPhone}
                  onChange={(e) => setForm((p) => ({ ...p, leaderPhone: e.target.value }))}
                  maxLength={11}
                  placeholder="中国大陆手机号"
                  className="event-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-white/70 mb-2.5">邮箱（选填）</label>
              <input
                type="email"
                value={form.leaderEmail}
                onChange={(e) => setForm((p) => ({ ...p, leaderEmail: e.target.value }))}
                className="event-input"
              />
            </div>

            {error && (
              <p className="rounded-2xl bg-red-400/10 border border-red-400/25 px-4 py-3 text-sm text-red-300">{error}</p>
            )}

            <button type="submit" disabled={submitting} className="event-btn-primary w-full !text-base">
              {submitting ? '创建中…' : '创建参赛单位并获取 ID'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EventRegistrationCreate;
