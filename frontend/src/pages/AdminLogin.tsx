import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, Shield } from 'lucide-react';
import { useAppSelector } from '../hooks/useStore';
import { useAuth } from '../hooks/useAuth';
import logo from '../assets/LOGO.png';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 如果已经登录且是管理员，重定向到后台
  useEffect(() => {
    if (isAuthenticated && user?.role === 'ADMIN') {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (!formData.username || !formData.password) {
      setError('请输入用户名和密码');
      setIsSubmitting(false);
      return;
    }

    try {
      // 使用用户名作为 identifier 进行登录
      const result = await login({ identifier: formData.username, password: formData.password });

      // 检查登录返回的用户角色
      if (result?.user?.role !== 'ADMIN') {
        setError('您不是管理员，无法访问后台');
        setIsSubmitting(false);
        return;
      }

      // 登录成功，等待状态更新后跳转
      setTimeout(() => {
        navigate('/admin', { replace: true });
      }, 100);
    } catch (err: any) {
      setError(err.response?.data?.message || '登录失败，请检查用户名和密码');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center px-4 py-12">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 animated-gradient opacity-30" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-4">
            <div className="relative w-24 h-24 overflow-hidden rounded-2xl ring-4 ring-cyan-400/50 shadow-[0_0_35px_rgba(6,182,212,0.6)]">
              <img src={logo} alt="Qifei Logo" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/20 to-purple-400/20 pointer-events-none" />
            </div>
          </div>
          <h1 className="text-2xl font-bold gradient-text mb-2">江苏起飞航空模拟飞行训练中心</h1>
          <p className="text-gray-400 text-sm">后台管理系统</p>
        </div>

        {/* Login Form */}
        <div className="glass-effect rounded-2xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-cyan-400/10 rounded-lg">
              <Shield className="w-5 h-5 text-cyan-400" />
            </div>
            <h2 className="text-xl font-semibold">管理员登录</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-2">
                用户名
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  id="username"
                  name="username"
                  type="text"
                  value={formData.username}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-gray-700 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500 transition-colors"
                  placeholder="请输入管理员用户名"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                密码
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-gray-700 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500 transition-colors"
                  placeholder="请输入密码"
                  autoComplete="current-password"
                  required
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full btn-primary py-3 flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{isSubmitting ? '登录中...' : '登录后台'}</span>
              {!isSubmitting && <Shield className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>

          {/* Back to Home */}
          <div className="mt-6 text-center">
            <a
              href="/"
              className="text-gray-400 hover:text-cyan-400 text-sm transition-colors inline-flex items-center gap-1"
            >
              ← 返回首页
            </a>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center text-gray-500 text-xs">
          <p>仅供授权管理员访问</p>
          <p className="mt-1">© 2026 起飞航空航天科技有限公司</p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
