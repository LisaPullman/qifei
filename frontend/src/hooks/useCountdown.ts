import { useEffect, useState } from 'react';

/**
 * 倒计时 hook：返回距目标时间的剩余天数（向上取整）与可读文案。
 * 目标时间已过返回 0；targetIso 异步到达时立即重算（不等待首个 30s tick）。
 */
export const useCountdown = (targetIso?: string | null) => {
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!targetIso) return;
    // targetIso 到达/变化时先同步算一次，再启动周期刷新
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, [targetIso]);

  if (!targetIso) return { days: 0, text: '', expired: true };

  const remainingMs = new Date(targetIso).getTime() - now;
  const expired = remainingMs <= 0;
  const days = Math.max(0, Math.ceil(remainingMs / (24 * 60 * 60 * 1000)));
  const text = expired
    ? '已截止'
    : days > 0
      ? `还剩 ${days} 天`
      : '今日截止';

  return { days, text, expired };
};
