import { useState, useCallback, useMemo } from 'react';
import { Mail, Phone, MapPin, MessageCircle, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import logo from '../assets/LOGO.png';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { t, language } = useLanguage();

  const handleSubscribe = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (email && email.includes('@')) {
      setSubscribed(true);
      setTimeout(() => {
        setSubscribed(false);
        setEmail('');
      }, 3000);
    }
  }, [email]);

  const handleEmailChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
  }, []);

  // Memoize link data for performance
  const quickLinks = useMemo(() => [
    { name: t('课程培训', 'Courses'), path: '/courses' },
    { name: t('科普中心', 'Science'), path: '/science' },
    { name: t('赛事中心', 'Competitions'), path: '/competitions' },
    { name: t('周边商城', 'Shop'), path: '/shop' },
    { name: t('关于我们', 'About'), path: '/about' }
  ], [t]);

  const resources = useMemo(() => [
    { name: t('起飞宝', 'QifeiBao'), path: import.meta.env.VITE_QIFEIBAO_URL || 'http://43.143.108.114/qifeibao', external: true },
    { name: t('学员风采', 'Students'), path: '/students' },
    { name: t('合作伙伴', 'Partners'), path: '/partners' },
    { name: t('加入我们', 'Careers'), path: '/careers' },
    { name: t('帮助中心', 'Help'), path: '/help' }
  ], [t]);

  const socialLinks = useMemo(() => [
    { name: t('微信公众号', 'WeChat'), icon: <MessageCircle className="w-5 h-5" />, label: t('微', 'WX') },
    { name: t('抖音', 'TikTok'), icon: null, label: t('抖', 'T') },
    { name: t('微博', 'Weibo'), icon: null, label: t('微', 'W') },
    { name: 'Bilibili', icon: null, label: 'B' }
  ], [t]);

  return (
    <footer className="relative mt-20 glass-effect border-t border-gray-800">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* 公司信息 */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-6 group">
              <div className="relative w-16 h-16 overflow-hidden rounded-xl ring-3 ring-cyan-400/40 shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all duration-300 group-hover:shadow-[0_0_30px_rgba(6,182,212,0.7)] group-hover:ring-cyan-400/70 group-hover:scale-105">
                <img src={logo} alt="Qifei Logo" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/20 to-purple-400/20 pointer-events-none" />
              </div>
              <div>
                <h3 className="text-xl font-bold gradient-text">起飞航空航天</h3>
                <p className="text-xs text-gray-400">Qifei Aerospace</p>
              </div>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              {t('培养未来航空航天人才，助力中国航空强国梦。我们致力于为青少年提供专业的航空航天教育。', 'Cultivating future aerospace talents to support China\'s aviation powerhouse dream. We are dedicated to providing professional aerospace education for teenagers.')}
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href="#"
                  className="w-10 h-10 flex items-center justify-center glass-effect rounded-lg hover:bg-cyan-400/20 transition-all group"
                  aria-label={social.name}
                >
                  {social.icon || <span className="text-gray-400 group-hover:text-cyan-400 text-sm font-bold">{social.label}</span>}
                </a>
              ))}
            </div>
          </div>

          {/* 快速链接 */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">{t('快速链接', 'Quick Links')}</h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="text-gray-400 hover:text-cyan-400 transition-colors text-sm inline-flex items-center gap-2 group">
                    <span className="w-1 h-1 bg-cyan-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 资源 */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">{t('更多资源', 'Resources')}</h4>
            <ul className="space-y-3">
              {resources.map((link) => (
                <li key={link.path}>
                  {link.external ? (
                    <a
                      href={link.path}
                      target="_blank"
                      rel="noreferrer"
                      className="text-gray-400 hover:text-cyan-400 transition-colors text-sm inline-flex items-center gap-2 group"
                    >
                      <span className="w-1 h-1 bg-cyan-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                      {link.name}
                    </a>
                  ) : (
                    <Link to={link.path} className="text-gray-400 hover:text-cyan-400 transition-colors text-sm inline-flex items-center gap-2 group">
                      <span className="w-1 h-1 bg-cyan-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                      {link.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* 订阅 */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">{t('订阅更新', 'Subscribe')}</h4>
            <p className="text-gray-400 text-sm mb-4">
              {t('订阅我们的新闻通讯，获取最新课程资讯和活动信息', 'Subscribe to our newsletter for the latest course updates and event information')}
            </p>
            <form onSubmit={handleSubscribe} className="space-y-3">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" aria-hidden="true" />
                <label htmlFor="footer-email" className="sr-only">{t('邮箱地址', 'Email Address')}</label>
                <input
                  id="footer-email"
                  type="email"
                  inputMode="email"
                  value={email}
                  onChange={handleEmailChange}
                  placeholder={t('输入您的邮箱', 'Enter your email')}
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-gray-700 rounded-lg focus:outline-none focus:border-cyan-400 text-sm text-white placeholder-gray-500 transition-colors"
                  required
                  aria-invalid={email && !email.includes('@') ? 'true' : 'false'}
                  aria-describedby="email-hint"
                />
              </div>
              <button
                type="submit"
                disabled={subscribed}
                className={`btn-primary w-full text-sm flex items-center justify-center gap-2 ${subscribed ? 'bg-green-500' : ''}`}
              >
                {subscribed ? (
                  <>
                    <span>✓ {t('订阅成功', 'Subscribed')}</span>
                  </>
                ) : (
                  <>
                    <span>{t('订阅', 'Subscribe')}</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* 联系方式 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12 pt-8 border-t border-gray-800">
          <div className="flex items-center gap-3 lg:col-span-1">
            <div className="w-10 h-10 flex items-center justify-center glass-effect rounded-lg">
              <MapPin className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">{t('地址', 'Address')}</p>
              <p className="text-white text-sm">{t('苏州工业园区星湖街555号', '555 Xinghu Street, SIP')}<br />({t('科教区独墅湖影剧院一层至二层', '1st-2nd Floor, Dushu Lake Theater')})</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center glass-effect rounded-lg">
              <Phone className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">{t('公司电话', 'Company Phone')}</p>
              <p className="text-white text-sm">0512-67282037</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center glass-effect rounded-lg">
              <Phone className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">{t('咨询电话', 'Hotline')}</p>
              <p className="text-white text-sm">19962798265<br /><span className="text-xs text-gray-500">({t('微信同号', 'WeChat')})</span></p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center glass-effect rounded-lg">
              <Mail className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">{t('邮箱', 'Email')}</p>
              <p className="text-white text-sm">foxbobby@qq.com</p>
            </div>
          </div>
        </div>

        {/* 底部版权 */}
        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-gray-500 text-sm">
              © 2026 {t('起飞航空航天科技有限公司 版权所有', 'Qifei Aerospace Technology Co., Ltd. All Rights Reserved')}
            </p>
            <div className="flex items-center gap-6 text-sm">
              <a href="#" className="text-gray-500 hover:text-cyan-400 transition-colors">{t('隐私政策', 'Privacy Policy')}</a>
              <a href="#" className="text-gray-500 hover:text-cyan-400 transition-colors">{t('服务条款', 'Terms of Service')}</a>
              <a href="#" className="text-gray-500 hover:text-cyan-400 transition-colors">{t('京ICP备XXXXXXXX号', 'ICP License')}</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
