import { useState, useEffect, useCallback, useMemo } from 'react';
import { Menu, X, Search, Bell, Globe } from 'lucide-react';
import { useLocation, Link, useNavigationType } from 'react-router-dom';
import { navMenu } from '../data/aircraftData';
import { useAppSelector } from '../hooks/useStore';
import { api } from '../services/api';
import logo from '../assets/LOGO.png';
import { useLanguage } from '../contexts/LanguageContext';

// Memoized navigation translations
const NAV_TRANSLATIONS: Record<string, { zh: string; en: string }> = {
  "首页": { zh: "首页", en: "Home" },
  "课程培训": { zh: "课程培训", en: "Courses" },
  "科普中心": { zh: "科普中心", en: "Science" },
  "赛事中心": { zh: "赛事中心", en: "Competitions" },
  "周边商城": { zh: "周边商城", en: "Shop" },
  "起飞宝": { zh: "起飞宝", en: "QifeiBao" },
  "互动游戏": { zh: "互动游戏", en: "Games" },
  "后台管理": { zh: "后台管理", en: "Admin" },
  "家长中心": { zh: "家长中心", en: "Parents" },
  "关于我们": { zh: "关于我们", en: "About" }
};

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const location = useLocation();
  const navigationType = useNavigationType();
  const isLoggedIn = useAppSelector((state) => Boolean(state.auth.token));
  const { language, toggleLanguage, t } = useLanguage();

  // Optimize scroll handling with passive event listener
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on navigation
  useEffect(() => {
    if (navigationType !== 'POP') {
      setIsMobileMenuOpen(false);
    }
  }, [location.pathname, navigationType]);

  // Fetch unread notifications with error handling
  useEffect(() => {
    const fetchUnread = async () => {
      if (!isLoggedIn) {
        setUnreadCount(0);
        return;
      }
      try {
        const response = await api.get('/notifications/unread-count');
        setUnreadCount(response.data.count || 0);
      } catch {
        // Silently fail on notification count errors
        setUnreadCount(0);
      }
    };
    fetchUnread();
  }, [isLoggedIn, location.pathname]);

  // Memoize active path check
  const isActive = useCallback((path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  }, [location.pathname]);

  // Memoize translation function
  const getNavItemName = useCallback((name: string) => {
    const translation = NAV_TRANSLATIONS[name];
    return translation ? (language === 'zh' ? translation.zh : translation.en) : name;
  }, [language]);

  // Memoize navigation items to prevent unnecessary re-renders
  const navItems = useMemo(() => {
    return navMenu.map((item) => ({
      ...item,
      displayName: getNavItemName(item.name)
    }));
  }, [getNavItemName]);

  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(prev => !prev);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled
        ? 'glass-effect py-3 shadow-lg'
        : 'bg-transparent py-5'
        }`}
    >
      <div className="container mx-auto px-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 md:gap-4 group">
          <div className="relative w-12 h-12 md:w-20 md:h-20 lg:w-32 lg:h-32 overflow-hidden rounded-xl md:rounded-2xl ring-2 md:ring-4 ring-cyan-400/50 shadow-[0_0_15px_md:0_0_30px_rgba(6,182,212,0.5)] transition-all duration-300 group-hover:shadow-[0_0_25px_md:0_0_50px_rgba(6,182,212,0.8)] group-hover:ring-cyan-400/80 group-hover:scale-105">
            <img src={logo} alt="Qifei Logo" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/20 to-purple-400/20 pointer-events-none" />
          </div>
          <div className="hidden md:block">
            <h1 className="text-xl md:text-2xl lg:text-3xl font-bold gradient-text drop-shadow-lg">
              {t("起飞航空航天", "Qifei Aerospace")}
            </h1>
            <p className="text-xs md:text-sm text-gray-300 font-medium drop-shadow">
              {t("Qifei Aerospace", "Jiangsu Qifei Aviation")}
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            item.external ? (
              <a
                key={item.path}
                href={item.path}
                target="_blank"
                rel="noreferrer"
                className="nav-link"
              >
                {item.displayName}
              </a>
            ) : (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
              >
                {item.displayName}
              </Link>
            )
          ))}
        </nav>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={toggleLanguage}
            className="p-2.5 text-gray-300 hover:text-white transition-colors flex items-center gap-1.5 rounded-lg hover:bg-white/5 cursor-pointer"
            title="Switch Language"
            aria-label="Switch Language"
          >
            <Globe className="w-5 h-5" />
            <span className="text-xs font-medium">{language === 'zh' ? 'EN' : '中文'}</span>
          </button>

          <Link to="/notifications" className="relative p-2.5 text-gray-300 hover:text-white transition-colors rounded-lg hover:bg-white/5 cursor-pointer" aria-label="Notifications">
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center font-medium">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>
          <Link to="/search" className="p-2.5 text-gray-300 hover:text-white transition-colors rounded-lg hover:bg-white/5 cursor-pointer" aria-label="Search">
            <Search className="w-5 h-5" />
          </Link>
          <Link
            to="/auth"
            className="px-5 py-2.5 text-sm font-medium text-gray-300 hover:text-white transition-colors rounded-lg hover:bg-white/5 cursor-pointer"
          >
            {t("登录", "Login")}
          </Link>
          <Link
            to="/auth"
            className="btn-primary text-sm px-5 py-2.5 shadow-md hover:shadow-lg"
          >
            {t("注册", "Register")}
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="lg:hidden text-white p-2.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden glass-effect mt-4 mx-4 rounded-xl overflow-hidden animate-in slide-in-from-top-2 duration-200 shadow-2xl">
          <nav className="flex flex-col p-4">
            {navItems.map((item) => (
              item.external ? (
                <a
                  key={item.path}
                  href={item.path}
                  target="_blank"
                  rel="noreferrer"
                  className="nav-link py-3.5 border-b border-gray-800 last:border-0 cursor-pointer"
                >
                  {item.displayName}
                </a>
              ) : (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`nav-link py-3.5 border-b border-gray-800 last:border-0 ${isActive(item.path) ? 'active' : ''} cursor-pointer`}
                >
                  {item.displayName}
                </Link>
              )
            ))}
            <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-gray-800">
              <button
                onClick={toggleLanguage}
                className="w-full py-2.5 text-gray-300 hover:text-white transition-colors flex items-center justify-center gap-2 rounded-lg hover:bg-white/5 cursor-pointer"
              >
                <Globe className="w-5 h-5" />
                <span className="font-medium">{language === 'zh' ? 'Switch to English' : '切换到中文'}</span>
              </button>
              <Link
                to="/auth"
                className="w-full py-2.5 text-gray-300 hover:text-white transition-colors text-center rounded-lg hover:bg-white/5 cursor-pointer"
              >
                {t("登录", "Login")}
              </Link>
              <Link
                to="/auth"
                className="btn-primary w-full py-2.5 text-center shadow-md"
              >
                {t("注册", "Register")}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
