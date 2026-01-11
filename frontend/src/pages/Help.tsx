import { useState } from 'react';
import { ChevronDown, Search, MessageCircle, Phone, Mail } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';

const Help = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqCategories = [
    {
      id: 'course',
      name: '课程相关',
      icon: '📚',
      faqs: [
        {
          question: '如何报名参加课程？',
          answer: '您可以通过我们的官方网站浏览课程列表，选择感兴趣的课程后点击"立即报名"按钮。首次报名需要先注册账号并完成登录。'
        },
        {
          question: '课程费用包含哪些内容？',
          answer: '课程费用通常包含：在线视频课程权限、配套教材资料、在线答疑服务、结业证书等。线下课程还包括场地使用和设备费用。'
        },
        {
          question: '课程可以退款吗？',
          answer: '开课前7天可全额退款，开课前3-7天退款50%，开课前3天内不予退款。如因特殊情况需要退款，请联系客服处理。'
        },
        {
          question: '课程有效期是多久？',
          answer: '在线课程自购买之日起有效期为1年，在此期间可以无限次观看学习。训练营类课程以实际训练周期为准。'
        }
      ]
    },
    {
      id: 'account',
      name: '账号问题',
      icon: '👤',
      faqs: [
        {
          question: '如何注册账号？',
          answer: '点击页面右上角的"注册"按钮，填写手机号码并获取验证码，设置密码后即可完成注册。'
        },
        {
          question: '忘记密码怎么办？',
          answer: '点击登录页面的"忘记密码"链接，输入注册时使用的手机号，获取验证码后即可重置密码。'
        },
        {
          question: '如何修改个人信息？',
          answer: '登录后点击右上角头像，选择"个人中心"，在个人信息页面可以修改昵称、头像、联系方式等信息。'
        },
        {
          question: '可以给孩子单独开账号吗？',
          answer: '可以的。家长账号可以在"我的孩子"中添加学员信息，为孩子创建独立的学习档案。'
        }
      ]
    },
    {
      id: 'payment',
      name: '支付问题',
      icon: '💳',
      faqs: [
        {
          question: '支持哪些支付方式？',
          answer: '我们支持微信支付、支付宝、银行卡等多种支付方式。'
        },
        {
          question: '支付成功后没有显示订单怎么办？',
          answer: '请先查看"我的订单"确认订单状态。如果状态未更新，请联系客服提供支付凭证，我们会尽快处理。'
        },
        {
          question: '可以开发票吗？',
          answer: '可以的。支付成功后可以在订单详情页面申请开具电子发票，发票类型支持个人和企业。'
        }
      ]
    },
    {
      id: 'technical',
      name: '技术问题',
      icon: '🔧',
      faqs: [
        {
          question: '视频无法播放怎么办？',
          answer: '请检查网络连接是否正常，尝试刷新页面或更换浏览器。如果问题依然存在，请联系技术支持。'
        },
        {
          question: '支持哪些浏览器？',
          answer: '推荐使用Chrome、Firefox、Safari等现代浏览器的最新版本以获得最佳体验。'
        },
        {
          question: '可以在手机上学习吗？',
          answer: '可以的。我们的网站支持响应式设计，可以在手机、平板等移动设备上正常使用。'
        }
      ]
    }
  ];

  const contactMethods = [
    {
      icon: <Phone className="w-6 h-6" />,
      title: '电话咨询',
      value: '400-888-8888',
      description: '工作日 9:00-18:00'
    },
    {
      icon: <MessageCircle className="w-6 h-6" />,
      title: '在线客服',
      value: '立即咨询',
      description: '7x24小时在线'
    },
    {
      icon: <Mail className="w-6 h-6" />,
      title: '邮件咨询',
      value: 'support@qifeiaero.com',
      description: '24小时内回复'
    }
  ];

  const filteredFaqs = faqCategories.map(category => ({
    ...category,
    faqs: category.faqs.filter(faq =>
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(category => category.faqs.length > 0);

  return (
    <div className="min-h-screen">
      <Breadcrumb
        title="帮助中心"
        description="查找常见问题解答，或联系我们的客服团队"
      />

      <div className="container mx-auto px-4 py-12">
        {/* Search */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              placeholder="搜索问题..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white/5 border border-gray-700 rounded-xl focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500 text-lg"
            />
          </div>
        </div>

        {/* Quick Contact */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {contactMethods.map((method, index) => (
            <div
              key={index}
              className="glass-effect rounded-2xl p-6 text-center hover:border-cyan-400/50 transition-all cursor-pointer group"
            >
              <div className="flex justify-center mb-4">
                <div className="w-14 h-14 flex items-center justify-center bg-cyan-400/10 rounded-xl group-hover:bg-cyan-400/20 transition-all">
                  {method.icon}
                </div>
              </div>
              <h3 className="text-lg font-semibold mb-2 text-white">{method.title}</h3>
              <p className="text-cyan-400 font-medium mb-1">{method.value}</p>
              <p className="text-gray-500 text-sm">{method.description}</p>
            </div>
          ))}
        </div>

        {/* FAQ Categories */}
        {filteredFaqs.length > 0 ? (
          <div className="space-y-8">
            {filteredFaqs.map((category) => (
              <div key={category.id} className="scroll-reveal">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <span className="text-3xl">{category.icon}</span>
                  <span className="gradient-text">{category.name}</span>
                </h2>
                <div className="space-y-4">
                  {category.faqs.map((faq, index) => (
                    <div
                      key={index}
                      className="glass-effect rounded-xl overflow-hidden"
                    >
                      <button
                        onClick={() => setOpenFaq(openFaq === index ? null : index)}
                        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-white/5 transition-all"
                      >
                        <span className="font-semibold text-white pr-4">{faq.question}</span>
                        <ChevronDown
                          className={`w-5 h-5 text-cyan-400 transition-transform flex-shrink-0 ${
                            openFaq === index ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {openFaq === index && (
                        <div className="px-6 pb-4">
                          <p className="text-gray-400 leading-relaxed">{faq.answer}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-400 text-lg">没有找到相关问题，请尝试其他关键词或联系客服</p>
          </div>
        )}

        {/* Still Need Help */}
        <div className="mt-16 glass-effect rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-bold mb-4">没有找到答案？</h3>
          <p className="text-gray-400 mb-6">我们的客服团队随时为您提供帮助</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/contact"
              className="btn-primary inline-flex items-center justify-center gap-2"
            >
              <Mail className="w-5 h-5" />
              联系我们
            </a>
            <button className="px-6 py-3 glass-effect rounded-full hover:bg-white/10 transition-all inline-flex items-center justify-center gap-2">
              <MessageCircle className="w-5 h-5" />
              在线咨询
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Help;
