import { Moon, Sun, Type } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

type Theme = 'light' | 'dark';
type FontSize = 'standard' | 'large' | 'xlarge';

const fontSizeLabels: Record<FontSize, string> = {
  standard: '标准',
  large: '大号',
  xlarge: '特大',
};

const nextFontSize: Record<FontSize, FontSize> = {
  standard: 'large',
  large: 'xlarge',
  xlarge: 'standard',
};

export default function DisplaySettings() {
  const { pathname } = useLocation();
  const isStudentArea = pathname.startsWith('/exam-student') && pathname !== '/exam-student/login';
  const isLoggedIn = Boolean(localStorage.getItem('studentToken'));
  const [theme, setTheme] = useState<Theme>(() => localStorage.getItem('examStudentTheme') === 'dark' ? 'dark' : 'light');
  const [fontSize, setFontSize] = useState<FontSize>(() => {
    const saved = localStorage.getItem('examStudentFontSize');
    return saved === 'standard' || saved === 'xlarge' ? saved : 'large';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('exam-student-active', 'exam-student-dark', 'exam-student-font-standard', 'exam-student-font-large', 'exam-student-font-xlarge');
    if (isStudentArea && isLoggedIn) {
      root.classList.add('exam-student-active', `exam-student-${theme}`, `exam-student-font-${fontSize}`);
    }
    return () => {
      root.classList.remove('exam-student-active', 'exam-student-dark', 'exam-student-font-standard', 'exam-student-font-large', 'exam-student-font-xlarge');
    };
  }, [fontSize, isLoggedIn, isStudentArea, theme]);

  if (!isStudentArea || !isLoggedIn) return null;

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('examStudentTheme', nextTheme);
  };

  const cycleFontSize = () => {
    const next = nextFontSize[fontSize];
    setFontSize(next);
    localStorage.setItem('examStudentFontSize', next);
  };

  return <aside className="exam-display-settings" aria-label="答题显示设置">
    <button type="button" onClick={toggleTheme} className="exam-display-button" aria-label={theme === 'light' ? '切换到深色模式' : '切换到浅色模式'} title={theme === 'light' ? '切换到深色模式' : '切换到浅色模式'}>
      {theme === 'light' ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
      <span>{theme === 'light' ? '深色' : '浅色'}</span>
    </button>
    <span className="exam-display-divider" aria-hidden="true" />
    <button type="button" onClick={cycleFontSize} className="exam-display-button" aria-label={`当前${fontSizeLabels[fontSize]}字体，点击切换字号`} title="切换字号">
      <Type aria-hidden="true" />
      <span>{fontSizeLabels[fontSize]}</span>
    </button>
  </aside>;
}
