import { Rocket } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface LoadingProps {
  fullScreen?: boolean;
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

const Loading = ({ fullScreen = false, message, size = 'md' }: LoadingProps) => {
  const { t } = useLanguage();

  const containerClass = fullScreen
    ? 'fixed inset-0 flex items-center justify-center bg-[#0a0a1a] z-50'
    : 'flex items-center justify-center py-12';

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  const dotSize = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5'
  };

  return (
    <div className={containerClass} role="status" aria-live="polite" aria-busy="true">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="absolute inset-0 bg-cyan-400 blur-xl opacity-50 animate-pulse" />
          <Rocket className={`${sizeClasses[size]} text-cyan-400 relative z-10 animate-bounce`} />
        </div>
        <div className="flex items-center gap-2" aria-hidden="true">
          <div className={`${dotSize[size]} bg-cyan-400 rounded-full animate-ping`} />
          <div className={`${dotSize[size]} bg-cyan-400 rounded-full animate-ping`} style={{ animationDelay: '0.2s' }} />
          <div className={`${dotSize[size]} bg-cyan-400 rounded-full animate-ping`} style={{ animationDelay: '0.4s' }} />
        </div>
        <p className="text-gray-400 text-sm">
          {message || t('加载中...', 'Loading...')}
        </p>
        <span className="sr-only">{t('正在加载内容，请稍候', 'Loading content, please wait')}</span>
      </div>
    </div>
  );
};

export default Loading;
