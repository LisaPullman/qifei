import { useState, useEffect, useCallback } from 'react';
import { ChevronUp } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { prefersReducedMotion } from '../utils/performance';

const BackToTop = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 500) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    // Use passive event listener for better scroll performance
    window.addEventListener('scroll', toggleVisibility, { passive: true });
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'instant' : 'smooth'
    });
  }, []);

  if (!isVisible) return null;

  return (
    <button
      onClick={scrollToTop}
      className="fixed bottom-8 right-8 z-50 w-12 h-12 flex items-center justify-center glass-effect rounded-full hover:bg-cyan-400/20 transition-all duration-300 group hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
      aria-label={t('返回顶部', 'Back to top')}
      title={t('返回顶部', 'Back to top')}
    >
      <ChevronUp className="w-6 h-6 text-cyan-400 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
    </button>
  );
};

export default BackToTop;
