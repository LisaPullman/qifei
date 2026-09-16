import { Suspense, useEffect, lazy, type ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { App as AntdApp, ConfigProvider, theme as antdTheme } from 'antd';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastProvider } from './components/Toast';
import Header from './components/Header';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import BackToTop from './components/BackToTop';
import ProtectedRoute from './components/ProtectedRoute';
import Hero from './components/Hero';
import AircraftShowcase from './components/AircraftShowcase';
import CompanyIntro from './components/CompanyIntro';
import CoursePreview from './components/CoursePreview';
import CTASection from './components/CTASection';
import OpeningMusic from './components/OpeningMusic';
import DisplaySettings from './pages/ExamStudent/DisplaySettings';

// Pages
const About = lazy(() => import('./pages/About'));
const Courses = lazy(() => import('./pages/Courses'));
const CourseDetail = lazy(() => import('./pages/CourseDetail'));
const Science = lazy(() => import('./pages/Science'));
const ScienceDetail = lazy(() => import('./pages/ScienceDetail'));
const ScienceChallenges = lazy(() => import('./pages/ScienceChallenges'));
const Competitions = lazy(() => import('./pages/Competitions'));
const CompetitionDetail = lazy(() => import('./pages/CompetitionDetail'));
const Shop = lazy(() => import('./pages/Shop'));
const Qifeibao = lazy(() => import('./pages/Qifeibao'));
const OnlineExams = lazy(() => import('./pages/OnlineExams'));
const ExamDetail = lazy(() => import('./pages/ExamDetail'));
const Auth = lazy(() => import('./pages/Auth'));
const Activities = lazy(() => import('./pages/Activities'));
const ActivityDetail = lazy(() => import('./pages/ActivityDetail'));
const Help = lazy(() => import('./pages/Help'));
const Contact = lazy(() => import('./pages/Contact'));
const Partners = lazy(() => import('./pages/Partners'));
const Students = lazy(() => import('./pages/Students'));
const LearningCenter = lazy(() => import('./pages/LearningCenter'));
const Orders = lazy(() => import('./pages/Orders'));
const OrderDetail = lazy(() => import('./pages/OrderDetail'));
const Awards = lazy(() => import('./pages/Awards'));
const Notifications = lazy(() => import('./pages/Notifications'));
const Support = lazy(() => import('./pages/Support'));
const Cart = lazy(() => import('./pages/Cart'));
const Careers = lazy(() => import('./pages/Careers'));
const Games = lazy(() => import('./pages/Games'));
const Admin = lazy(() => import('./pages/Admin'));
const AdminPilots = lazy(() => import('./pages/AdminPilots'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
// 赛事报名模块（V1）：领队三页
const EventRegistrationCreate = lazy(() => import('./pages/EventRegistrationCreate'));
const EventRegistrationLogin = lazy(() => import('./pages/EventRegistrationLogin'));
const EventRegistrationEdit = lazy(() => import('./pages/EventRegistrationEdit'));
const SearchPage = lazy(() => import('./pages/Search'));
const NotFound = lazy(() => import('./pages/NotFound'));
const ExamStudentLogin = lazy(() => import('./pages/ExamStudent/Login'));
const ExamStudentHome = lazy(() => import('./pages/ExamStudent/Home'));
const Practice = lazy(() => import('./pages/ExamStudent/Practice'));
const ExamSession = lazy(() => import('./pages/ExamStudent/ExamSession'));
const WrongQuestions = lazy(() => import('./pages/ExamStudent/WrongQuestions'));
const Leaderboard = lazy(() => import('./pages/ExamStudent/Leaderboard'));
const ExamCenterLogin = lazy(() => import('./pages/ExamCenterLogin'));
import './styles/global.css';

// 赛事报名模块的 antd 暗色主题（Drawer/Select/Modal 与站点深色风格一致）
const eventAntdTheme = {
  algorithm: antdTheme.darkAlgorithm,
  token: {
    colorPrimary: '#38bdf8',
    colorBgContainer: 'rgba(255,255,255,0.06)',
    colorBgElevated: '#161b2e',
    borderRadius: 14,
    fontFamily: 'inherit',
  },
};

/** 赛事报名相关页面统一包装：antd 暗色主题 + App 上下文（message/modal） */
const EventAntdProvider = ({ children }: { children: ReactNode }) => (
  <ConfigProvider theme={eventAntdTheme}>
    <AntdApp>{children}</AntdApp>
  </ConfigProvider>
);

// 滚动显示动画 hook
const useScrollReveal = () => {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    document.querySelectorAll('.scroll-reveal').forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);
};

// 首页组件
const HomePage = () => {
  return (
    <>
      <Hero />
      <CompanyIntro />
      <CoursePreview />
      <AircraftShowcase />
      <CTASection />
    </>
  );
};

// 学员答题区路由守卫：无学员令牌时跳转登录，避免渲染半屏页面后才被踢回登录页。
const StudentProtectedRoute = ({ children }: { children: ReactNode }) => {
  const token = localStorage.getItem('studentToken');
  if (!token) return <Navigate to="/exam-student/login" replace />;
  return <>{children}</>;
};

import { LanguageProvider } from './contexts/LanguageContext';

// AppShell 必须在 <Router> 内部渲染：useLocation 只能在 Router 上下文中调用。
// App 负责 Provider 与 Router 装配，AppShell 负责按路由决定全局外壳（导航/页脚/音乐）。
function AppShell() {
  useScrollReveal();
  const { pathname } = useLocation();
  // 学员答题区是独立全屏界面（自带头部与返回入口），隐藏官网全局导航/页脚，避免重复。
  const isStudentArea = pathname.startsWith('/exam-student') && pathname !== '/exam-student/login';

  return (
    <div className="min-h-screen site-shell">
      <OpeningMusic />
      <ScrollToTop />
      {!isStudentArea && <Header />}
      <DisplaySettings />

      {/* 跳转到主内容的链接 */}
      <a href="#main-content" className="skip-to-main">跳转到主内容</a>

      <main id="main-content" tabIndex={-1}>
        <Suspense fallback={<div className="p-8 text-center text-gray-400">加载中...</div>}>
          <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/courses" element={<Courses />} />
                    <Route path="/courses/:id" element={<CourseDetail />} />
                    <Route path="/science" element={<Science />} />
                    <Route path="/science/challenges" element={<ScienceChallenges />} />
                    <Route path="/science/:id" element={<ScienceDetail />} />
                    <Route path="/competitions" element={<Competitions />} />
                    <Route path="/competitions/:id" element={<CompetitionDetail />} />
                    {/* 赛事报名模块（V1）：AntdApp 提供 message/modal 上下文 */}
                    <Route path="/event-registration/create" element={<EventAntdProvider><EventRegistrationCreate /></EventAntdProvider>} />
                    <Route path="/event-registration/login" element={<EventAntdProvider><EventRegistrationLogin /></EventAntdProvider>} />
                    <Route path="/event-registration/edit/:code" element={<EventAntdProvider><EventRegistrationEdit /></EventAntdProvider>} />
                    <Route path="/shop" element={<Shop />} />
                    <Route path="/qifeibao" element={<Qifeibao />} />
                    <Route path="/exams" element={<OnlineExams />} />
                    <Route path="/exams/:id" element={<ExamDetail />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/activities" element={<Activities />} />
                    <Route path="/activities/:id" element={<ActivityDetail />} />
                    <Route path="/learning" element={<LearningCenter />} />
                    <Route path="/games" element={<Games />} />
                    <Route path="/admin-login" element={<AdminLogin />} />
                    <Route path="/exam-center/login" element={<ExamCenterLogin />} />
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute requireAdmin>
                          <EventAntdProvider>
                            <Admin />
                          </EventAntdProvider>
                        </ProtectedRoute>
                      }
                    />
                    <Route path="/admin/pilots" element={<Navigate to="/admin-login" replace />} />
                    <Route path="/exam-student/login" element={<ExamStudentLogin />} />
                    <Route path="/exam-student" element={<StudentProtectedRoute><ExamStudentHome /></StudentProtectedRoute>} />
                    <Route path="/exam-student/practice" element={<StudentProtectedRoute><Practice /></StudentProtectedRoute>} />
                    <Route path="/exam-student/exam" element={<StudentProtectedRoute><ExamSession /></StudentProtectedRoute>} />
                    <Route path="/exam-student/wrong-questions" element={<StudentProtectedRoute><WrongQuestions /></StudentProtectedRoute>} />
                    <Route path="/exam-student/leaderboard" element={<StudentProtectedRoute><Leaderboard /></StudentProtectedRoute>} />
                    <Route path="/orders" element={<Orders />} />
                    <Route path="/orders/:id" element={<OrderDetail />} />
                    <Route path="/awards" element={<Awards />} />
                    <Route path="/notifications" element={<Notifications />} />
                    <Route path="/support" element={<Support />} />
                    <Route path="/help" element={<Help />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/partners" element={<Partners />} />
                    <Route path="/students" element={<Students />} />
                    <Route path="/careers" element={<Careers />} />
                    <Route path="/search" element={<SearchPage />} />
                    <Route path="/auth" element={<Auth />} />
                    <Route path="/404" element={<NotFound />} />
                    <Route path="*" element={<Navigate to="/404" replace />} />
                  </Routes>
                </Suspense>
              </main>

      {!isStudentArea && <BackToTop />}
      {!isStudentArea && <Footer />}
    </div>
  );
}

function App() {
  return (
    <LanguageProvider>
      <ToastProvider>
        <ErrorBoundary>
          <Router>
            <AppShell />
          </Router>
        </ErrorBoundary>
      </ToastProvider>
    </LanguageProvider>
  );
}

export default App;
