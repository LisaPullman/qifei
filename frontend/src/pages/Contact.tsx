import { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageCircle, Clock } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    }, 3000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const contactInfo = [
    {
      icon: <Phone className="w-6 h-6" />,
      title: '电话咨询',
      content: '400-888-8888',
      subtext: '工作日 9:00-18:00'
    },
    {
      icon: <Mail className="w-6 h-6" />,
      title: '邮箱联系',
      content: 'info@qifeiaero.com',
      subtext: '24小时内回复'
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      title: '公司地址',
      content: '北京市海淀区中关村航空航天科技园',
      subtext: '欢迎来访，请提前预约'
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: '工作时间',
      content: '周一至周五 9:00-18:00',
      subtext: '节假日休息'
    }
  ];

  const socialPlatforms = [
    { name: '微信公众号', icon: '💬', followers: '10万+' },
    { name: '抖音', icon: '📱', followers: '50万+' },
    { name: '微博', icon: '🔴', followers: '20万+' },
    { name: 'Bilibili', icon: '📺', followers: '15万+' }
  ];

  return (
    <div className="min-h-screen">
      <Breadcrumb
        title="联系我们"
        description="我们随时准备为您解答疑问和提供帮助"
      />

      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="glass-effect rounded-2xl p-8">
              <h2 className="text-2xl font-bold mb-6 gradient-text">发送消息</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      姓名 *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-white/5 border border-gray-700 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                      placeholder="请输入您的姓名"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      邮箱 *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-white/5 border border-gray-700 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                      placeholder="请输入您的邮箱"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      电话
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-white/5 border border-gray-700 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                      placeholder="请输入您的电话"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      咨询类型 *
                    </label>
                    <select
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-white/5 border border-gray-700 rounded-lg focus:outline-none focus:border-cyan-400 text-white"
                    >
                      <option value="" className="bg-gray-800">请选择咨询类型</option>
                      <option value="course" className="bg-gray-800">课程咨询</option>
                      <option value="cooperation" className="bg-gray-800">合作洽谈</option>
                      <option value="technical" className="bg-gray-800">技术支持</option>
                      <option value="complaint" className="bg-gray-800">投诉建议</option>
                      <option value="other" className="bg-gray-800">其他</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    消息内容 *
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    className="w-full px-4 py-3 bg-white/5 border border-gray-700 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500 resize-none"
                    placeholder="请描述您的问题或需求..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitted}
                  className={`btn-primary w-full flex items-center justify-center gap-2 ${
                    submitted ? 'bg-green-500' : ''
                  }`}
                >
                  {submitted ? (
                    <>
                      <span>✓ 发送成功</span>
                    </>
                  ) : (
                    <>
                      <span>发送消息</span>
                      <Send className="w-5 h-5" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-6">
            {/* Quick Contact Cards */}
            <div className="space-y-4">
              {contactInfo.map((info, index) => (
                <div
                  key={index}
                  className="glass-effect rounded-xl p-5 hover:border-cyan-400/50 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 flex items-center justify-center bg-cyan-400/10 rounded-lg flex-shrink-0">
                      <div className="text-cyan-400">{info.icon}</div>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-white mb-1">{info.title}</h3>
                      <p className="text-cyan-400 text-sm mb-1">{info.content}</p>
                      <p className="text-gray-500 text-xs">{info.subtext}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Live Chat */}
            <div className="glass-effect rounded-xl p-6 text-center">
              <MessageCircle className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">在线客服</h3>
              <p className="text-gray-400 text-sm mb-4">
                7x24小时在线，即时响应
              </p>
              <button className="w-full btn-primary py-3">
                开始对话
              </button>
            </div>

            {/* Social Media */}
            <div className="glass-effect rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">关注我们</h3>
              <div className="grid grid-cols-2 gap-3">
                {socialPlatforms.map((platform, index) => (
                  <a
                    key={index}
                    href="#"
                    className="flex items-center gap-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-all group"
                  >
                    <span className="text-2xl">{platform.icon}</span>
                    <div>
                      <p className="text-sm font-medium text-white group-hover:text-cyan-400">
                        {platform.name}
                      </p>
                      <p className="text-xs text-gray-500">{platform.followers}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Map Section */}
        <div className="mt-16">
          <div className="glass-effect rounded-2xl overflow-hidden">
            <div className="aspect-video bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center relative">
              <div className="text-center z-10">
                <MapPin className="w-16 h-16 text-cyan-400 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-white mb-2">江苏起飞航空模拟飞行训练中心</h3>
                <p className="text-gray-400">北京市海淀区中关村航空航天科技园</p>
                <button className="mt-4 px-6 py-2 glass-effect rounded-full hover:bg-white/10 transition-all">
                  查看路线
                </button>
              </div>
              {/* Decorative Grid */}
              <div className="absolute inset-0 opacity-10">
                <div className="w-full h-full" style={{
                  backgroundImage: 'linear-gradient(rgba(0, 212, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 212, 255, 0.1) 1px, transparent 1px)',
                  backgroundSize: '50px 50px'
                }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
