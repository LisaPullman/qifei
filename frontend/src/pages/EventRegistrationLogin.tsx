import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, RefreshCw } from 'lucide-react';

import { fetchEventTeam, resetEventTeamCode } from '../services/eventApi';

/**
 * 6 位参赛单位 ID 登录（spec 10.6）。
 * 居中磨砂卡片 + 超大等宽数字输入；附带「忘记 ID」自助重置。
 */
const EventRegistrationLogin = () => {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [resetForm, setResetForm] = useState({ teamCode: '', leaderPhone: '' });
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(code)) return setError('请输入 6 位数字参赛单位 ID');
    setLoading(true);
    try {
      await fetchEventTeam(code);
      navigate(`/event-registration/edit/${code}`);
    } catch (err: any) {
      const status = (err as any)?.status;
      setError(status === 423 ? err.message : '参赛单位 ID 不存在或赛事已关闭');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetMessage(null);
    if (!/^\d{6}$/.test(resetForm.teamCode)) return setResetMessage('请输入 6 位数字旧 ID');
    if (!/^1[3-9]\d{9}$/.test(resetForm.leaderPhone)) return setResetMessage('请输入正确的领队手机号');
    try {
      const result = await resetEventTeamCode(resetForm.teamCode, resetForm.leaderPhone);
      setResetMessage(`重置成功！新 ID：${result.teamCode}，请立即使用新 ID 登录并截图保存`);
      setCode(result.teamCode);
    } catch (err: any) {
      setResetMessage(err?.message || '参赛单位 ID 不存在或领队手机号不匹配');
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-md">
        <Link to="/competitions" className="inline-flex items-center gap-2 text-white/45 hover:text-white/80 mb-6 text-sm transition-colors">
          <ArrowLeft className="w-4 h-4" /> 返回赛事中心
        </Link>

        <div className="event-card p-8 sm:p-10 text-center event-rise relative overflow-hidden">
          <div
            className="absolute inset-x-0 -top-20 h-40 pointer-events-none"
            style={{ background: 'radial-gradient(55% 100% at 50% 0%, rgba(125,105,255,0.16) 0%, transparent 70%)' }}
          />
          <span
            className="event-icon-bubble w-16 h-16 rounded-[20px] mx-auto mb-5"
            style={{ background: 'linear-gradient(135deg,#7a5cf0,#b45cf0)', boxShadow: '0 12px 32px rgba(150,105,250,0.4), inset 0 1px 0 rgba(255,255,255,0.3)' }}
          >
            <KeyRound className="w-8 h-8 text-white" />
          </span>
          <h1 className="event-headline text-2xl sm:text-[28px] text-white">参赛单位 ID 登录</h1>
          <p className="text-white/50 text-sm mt-2.5 mb-8">输入创建单位时获得的 6 位 ID 进入报名编辑页</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="text"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              placeholder="••••••"
              aria-label="6 位参赛单位 ID"
              className="event-input !text-center !text-[32px] sm:!text-4xl !font-mono !tracking-[0.45em] !py-5"
              style={{ borderRadius: 20 }}
              autoFocus
            />
            {error && (
              <p className="rounded-2xl bg-red-400/10 border border-red-400/25 px-4 py-3 text-sm text-red-300">{error}</p>
            )}
            <button type="submit" disabled={loading} className="event-btn-primary w-full !text-base">
              {loading ? '验证中…' : '登 录'}
            </button>
          </form>

          <div className="mt-7">
            <button
              onClick={() => setShowReset((v) => !v)}
              className="text-[13px] text-white/45 hover:text-cyan-300 transition-colors inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> 忘记 ID？凭领队手机号重置
            </button>
          </div>

          {showReset && (
            <form onSubmit={handleReset} className="mt-4 space-y-3 rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-left">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={resetForm.teamCode}
                onChange={(e) => setResetForm((p) => ({ ...p, teamCode: e.target.value.replace(/\D/g, '') }))}
                placeholder="旧参赛单位 ID（6 位）"
                className="event-input"
              />
              <input
                type="tel"
                maxLength={11}
                value={resetForm.leaderPhone}
                onChange={(e) => setResetForm((p) => ({ ...p, leaderPhone: e.target.value.replace(/\D/g, '') }))}
                placeholder="领队手机号"
                className="event-input"
              />
              {resetMessage && <p className="text-[13px] text-amber-200/90 leading-relaxed">{resetMessage}</p>}
              <button type="submit" className="event-btn-ghost w-full !min-h-[46px] !text-sm">
                重置 ID
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventRegistrationLogin;
