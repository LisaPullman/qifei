import { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { useToast } from '../components/Toast';
import { useAppDispatch, useAppSelector } from '../hooks/useStore';
import { login, register, sendCode } from '../store/slices/authSlice';
import { useLanguage } from '../contexts/LanguageContext';

const Auth = () => {
  const { t } = useLanguage();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [formData, setFormData] = useState({
    phone: '',
    password: '',
    name: '',
    verifyCode: ''
  });

  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { success, error } = useToast();
  const authStatus = useAppSelector((state) => state.auth.status);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isLogin) {
        await dispatch(login({ identifier: formData.phone, password: formData.password })).unwrap();
        success('登录成功');
      } else {
        await dispatch(
          register({
            phone: formData.phone,
            password: formData.password,
            name: formData.name,
            code: formData.verifyCode
          })
        ).unwrap();
        success('注册成功');
      }
      navigate('/');
    } catch (err: any) {
      error(err?.message || '操作失败');
    }
  };

  const handleSendCode = async () => {
    if (!formData.phone) {
      error('请先输入手机号');
      return;
    }
    setIsSendingCode(true);
    try {
      const result = await dispatch(sendCode(formData.phone)).unwrap();
      success(`验证码已发送: ${result.code}`);
    } catch (err: any) {
      error(err?.message || '发送验证码失败');
    } finally {
      setIsSendingCode(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="glass-effect rounded-3xl p-8">
          {/* 标题 */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">
              <span className="gradient-text">{isLogin ? t('登录', 'Login') : t('注册', 'Register')}</span>
            </h1>
            <p className="text-gray-400">
              {isLogin
                ? t('欢迎回来！请登录您的账户', 'Welcome back! Please log in to your account')
                : t('创建账户，开始您的航空航天之旅', 'Create an account and start your aerospace journey')
              }
            </p>
          </div>

          {/* 表单 */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">{t('姓名', 'Name')}</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={t('请输入您的姓名', 'Enter your name')}
                    className="w-full pl-12 pr-4 py-3 bg-white/5 border border-gray-700 rounded-xl focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                    required
                  />
                </div>
              </div>
            )}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">{t('手机号', 'Phone')}</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    inputMode="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder={t('请输入手机号', 'Enter phone number')}
                    className="w-full pl-12 pr-4 py-3 bg-white/5 border border-gray-700 rounded-xl focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                    required
                  />
                </div>
              </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">{t('密码', 'Password')}</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder={t('请输入密码', 'Enter password')}
                  className="w-full pl-12 pr-12 py-3 bg-white/5 border border-gray-700 rounded-xl focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">{t('验证码', 'Verification Code')}</label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={formData.verifyCode}
                    onChange={(e) => setFormData({ ...formData, verifyCode: e.target.value })}
                    placeholder={t('请输入验证码', 'Enter verification code')}
                    className="flex-1 px-4 py-3 bg-white/5 border border-gray-700 rounded-xl focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={handleSendCode}
                    disabled={isSendingCode}
                    className="px-6 py-3 glass-effect rounded-xl hover:bg-white/10 active:bg-white/20 transition-all text-sm font-medium whitespace-nowrap disabled:opacity-60"
                  >
                    {isSendingCode ? t('发送中...', 'Sending...') : t('获取验证码', 'Get Code')}
                  </button>
                </div>
              </div>
            )}

            {isLogin && (
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-gray-400 cursor-pointer">
                  <input type="checkbox" className="w-6 h-6 rounded" />
                  <span>{t('记住我', 'Remember me')}</span>
                </label>
                <a href="#" className="text-cyan-400 hover:text-cyan-300">
                  {t('忘记密码？', 'Forgot password?')}
                </a>
              </div>
            )}

            <button
              type="submit"
              className="btn-primary w-full flex items-center justify-center gap-2"
              disabled={authStatus === 'loading'}
            >
              {authStatus === 'loading' ? t('处理中...', 'Processing...') : isLogin ? t('登录', 'Login') : t('注册', 'Register')}
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>

          {/* 切换登录/注册 */}
          <div className="mt-6 text-center">
            <p className="text-gray-400">
              {isLogin ? t('还没有账户？', "Don't have an account?") : t('已有账户？', 'Already have an account?')}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="ml-2 text-cyan-400 hover:text-cyan-300 font-medium"
              >
                {isLogin ? t('立即注册', 'Register Now') : t('立即登录', 'Login Now')}
              </button>
            </p>
          </div>

          {/* 第三方登录 */}
          {isLogin && (
            <div className="mt-8">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-700"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-[#0a0a1a] text-gray-400">{t('或使用以下方式登录', 'Or login with')}</span>
                </div>
              </div>

              <div className="mt-6 flex justify-center gap-4">
                <button className="w-12 h-12 glass-effect rounded-xl flex items-center justify-center hover:bg-white/10 transition-all">
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z"/>
                  </svg>
                </button>
                <button className="w-12 h-12 glass-effect rounded-xl flex items-center justify-center hover:bg-white/10 transition-all">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C5.373 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.6.11.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
                  </svg>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 服务条款 */}
        <p className="text-center text-xs text-gray-500 mt-6">
          {t('登录即表示您同意我们的', 'By logging in, you agree to our ')}
          <a href="#" className="text-cyan-400 hover:text-cyan-300">{t('服务条款', 'Terms of Service')}</a>
          {' '}{t('和', 'and')}{' '}
          <a href="#" className="text-cyan-400 hover:text-cyan-300">{t('隐私政策', 'Privacy Policy')}</a>
        </p>
      </div>
    </div>
  );
};

export default Auth;
