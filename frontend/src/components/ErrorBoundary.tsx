import { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { logger } from '../utils/logger';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

const ErrorBoundaryContent = ({
  error,
  onReset
}: {
  error: Error | null;
  onReset: () => void;
}) => {
  const { t, language } = useLanguage();

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#0a0a1a]" role="alert" aria-live="assertive">
      <div className="max-w-2xl w-full text-center">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="absolute inset-0 bg-red-500 blur-xl opacity-20" />
            <AlertTriangle className="w-20 h-20 text-red-500 relative" aria-hidden="true" />
          </div>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
          {t('哎呀，出现了一些问题', 'Oops, something went wrong')}
        </h1>

        <p className="text-gray-400 text-lg mb-8">
          {t(
            '系统遇到了一个意外错误。我们已经记录了这个问题，请稍后再试。',
            'The system encountered an unexpected error. We have logged this issue. Please try again later.'
          )}
        </p>

        {error && import.meta.env.DEV && (
          <details className="mb-8 text-left">
            <summary className="cursor-pointer text-gray-500 hover:text-gray-300 transition-colors mb-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded">
              {t('查看错误详情', 'View error details')}
            </summary>
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 overflow-auto">
              <code className="text-red-400 text-sm">
                {error.toString()}
              </code>
            </div>
          </details>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onReset}
            className="btn-primary flex items-center gap-2"
            aria-label={t('重新加载页面', 'Reload the page')}
          >
            <RefreshCw className="w-5 h-5" aria-hidden="true" />
            <span>{t('重新加载', 'Reload')}</span>
          </button>
          <a
            href="/"
            className="px-6 py-3 glass-effect rounded-full hover:bg-white/10 transition-all inline-flex items-center gap-2"
            aria-label={t('返回首页', 'Go to homepage')}
          >
            <Home className="w-5 h-5" aria-hidden="true" />
            <span>{t('返回首页', 'Home')}</span>
          </a>
        </div>
      </div>
    </div>
  );
};

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log error to console in development
    logger.error('ErrorBoundary caught an error:', error, errorInfo);

    // Log error state for debugging
    this.setState({ errorInfo });

    // TODO: In production, send error to error tracking service
    // Example: Sentry.captureException(error, { extra: { errorInfo } });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <ErrorBoundaryContent
          error={this.state.error}
          onReset={this.handleReset}
        />
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
