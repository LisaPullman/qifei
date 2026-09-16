import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

/** 6 位参赛单位 ID 高亮展示 + 复制按钮（等宽渐变大数字） */
const IdCodeHighlight = ({ code, size = 'md' }: { code: string; size?: 'md' | 'lg' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 剪贴板不可用时静默失败（如非 https 环境）
    }
  };

  return (
    <div className="inline-flex items-center gap-3">
      <span className={`event-code-display ${size === 'lg' ? 'text-[44px] sm:text-6xl' : 'text-[26px] sm:text-3xl'}`}>
        {code}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        className="event-btn-mini !rounded-xl !p-2.5"
        aria-label="复制参赛单位 ID"
        title="复制参赛单位 ID"
      >
        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-white/70" />}
      </button>
    </div>
  );
};

export default IdCodeHighlight;
