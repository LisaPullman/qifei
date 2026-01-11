import { useState } from 'react';
import { Handshake, GraduationCap, Award, Globe, Users, Check, ArrowRight } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';
import { useToast } from '../components/Toast';
import { api } from '../services/api';

const Partners = () => {
  const [submitted, setSubmitted] = useState(false);
  const { success, error } = useToast();
  const [formData, setFormData] = useState({
    organizationName: '',
    contactName: '',
    contactPhone: '',
    contactEmail: '',
    description: '',
    cooperationType: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/partners/apply', {
        organizationName: formData.organizationName,
        contactName: formData.contactName,
        contactPhone: formData.contactPhone,
        contactEmail: formData.contactEmail,
        description: `${formData.cooperationType} - ${formData.description}`
      });
      setSubmitted(true);
      setFormData({
        organizationName: '',
        contactName: '',
        contactPhone: '',
        contactEmail: '',
        description: '',
        cooperationType: ''
      });
      success('申请提交成功');
      setTimeout(() => setSubmitted(false), 3000);
    } catch (err: any) {
      error(err?.message || '提交失败');
    }
  };

  const cooperationTypes = [
    { id: 'training', title: '企业培训', desc: '为企业提供航空航天主题培训', icon: '🏢' },
    { id: 'competition', title: '赛事合作', desc: '联合举办青少年航空赛事', icon: '🏆' },
    { id: 'venue', title: '场地合作', desc: '共享教学资源和场地设施', icon: '📍' },
    { id: 'content', title: '内容合作', desc: '联合开发科普教育内容', icon: '📚' },
    { id: 'promotion', title: '推广合作', desc: '品牌联合营销与推广', icon: '📢' },
    { id: 'investment', title: '投资合作', desc: '战略投资与业务合作', icon: '💰' }
  ];

  const benefits = [
    { icon: <Users className="w-6 h-6" />, title: '广泛受众', desc: '接触全国10万+学员家庭' },
    { icon: <GraduationCap className="w-6 h-6" />, title: '专业品牌', desc: '与中国航空航天教育领导品牌合作' },
    { icon: <Globe className="w-6 h-6" />, title: '全国覆盖', desc: '覆盖10+城市的教学基地' },
    { icon: <Award className="w-6 h-6" />, title: '权威认证', desc: '国家高新技术企业、科普教育基地' }
  ];

  const partners = [
    { name: '北京航空航天大学', type: '高校', logo: '🎓' },
    { name: '中国航空学会', type: '协会', logo: '🛩️' },
    { name: '中国宇航学会', type: '协会', logo: '🚀' },
    { name: '西北工业大学', type: '高校', logo: '🏫' },
    { name: '南京航空航天大学', type: '高校', logo: '✈️' },
    { name: '中国商飞', type: '企业', logo: '🛫' }
  ];

  return (
    <div className="min-h-screen">
      <Breadcrumb
        title="合作伙伴"
        description="携手共创航空航天教育美好未来"
      />

      <div className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16 scroll-reveal">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 flex items-center justify-center bg-gradient-to-br from-cyan-400 to-purple-500 rounded-2xl">
              <Handshake className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="gradient-text">合作共赢</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            我们诚挚邀请各类机构、企业、学校加入我们的合作伙伴网络，
            共同推动中国航空航天教育事业的发展
          </p>
        </div>

        {/* Benefits */}
        <section className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-12">
            <span className="gradient-text">合作优势</span>
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="glass-effect rounded-2xl p-6 text-center hover:border-cyan-400/50 transition-all scroll-reveal"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex justify-center mb-4">
                  <div className="w-14 h-14 flex items-center justify-center bg-cyan-400/10 rounded-xl">
                    <div className="text-cyan-400">{benefit.icon}</div>
                  </div>
                </div>
                <h3 className="text-lg font-semibold mb-2 text-white">{benefit.title}</h3>
                <p className="text-gray-400 text-sm">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Cooperation Types */}
        <section className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-4">
            <span className="gradient-text">合作模式</span>
          </h2>
          <p className="text-gray-400 text-center mb-12">选择适合您的合作方式</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cooperationTypes.map((type) => (
              <div
                key={type.id}
                className="glass-effect rounded-2xl p-6 hover:border-cyan-400/50 transition-all group cursor-pointer"
              >
                <div className="text-4xl mb-4">{type.icon}</div>
                <h3 className="text-xl font-semibold mb-2 text-white group-hover:text-cyan-400 transition-colors">
                  {type.title}
                </h3>
                <p className="text-gray-400 text-sm">{type.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Existing Partners */}
        <section className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-12">
            <span className="gradient-text">合作伙伴</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {partners.map((partner, index) => (
              <div
                key={index}
                className="glass-effect rounded-xl p-6 text-center hover:bg-white/10 transition-all"
              >
                <div className="text-4xl mb-3">{partner.logo}</div>
                <h3 className="font-semibold text-white text-sm mb-1">{partner.name}</h3>
                <p className="text-gray-500 text-xs">{partner.type}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Application Form */}
        <section className="max-w-4xl mx-auto">
          <div className="glass-effect rounded-2xl p-8 md:p-12">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold mb-4">
                <span className="gradient-text">申请合作</span>
              </h2>
              <p className="text-gray-400">
                填写以下信息，我们的团队将在3个工作日内与您联系
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    公司名称 *
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 bg-white/5 border border-gray-700 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                    placeholder="请输入公司名称"
                    value={formData.organizationName}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, organizationName: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    联系人 *
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 bg-white/5 border border-gray-700 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                    placeholder="请输入联系人姓名"
                    value={formData.contactName}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, contactName: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    联系电话 *
                  </label>
                  <input
                    type="tel"
                    required
                    className="w-full px-4 py-3 bg-white/5 border border-gray-700 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                    placeholder="请输入联系电话"
                    value={formData.contactPhone}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, contactPhone: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    邮箱 *
                  </label>
                  <input
                    type="email"
                    required
                    className="w-full px-4 py-3 bg-white/5 border border-gray-700 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500"
                    placeholder="请输入邮箱地址"
                    value={formData.contactEmail}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, contactEmail: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  意向合作类型 *
                </label>
                <select
                  required
                  className="w-full px-4 py-3 bg-white/5 border border-gray-700 rounded-lg focus:outline-none focus:border-cyan-400 text-white"
                  value={formData.cooperationType}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, cooperationType: e.target.value }))
                  }
                >
                  <option value="" className="bg-gray-800">请选择合作类型</option>
                  {cooperationTypes.map(type => (
                    <option key={type.id} value={type.id} className="bg-gray-800">
                      {type.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  合作意向描述 *
                </label>
                <textarea
                  required
                  rows={4}
                  className="w-full px-4 py-3 bg-white/5 border border-gray-700 rounded-lg focus:outline-none focus:border-cyan-400 text-white placeholder-gray-500 resize-none"
                  placeholder="请简要描述您的合作意向..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                />
              </div>

              <div className="flex items-start gap-3">
                <Check className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                <p className="text-gray-400 text-sm">
                  提交即表示您同意我们的隐私政策，我们将严格保护您的商业信息
                </p>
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
                    <Check className="w-5 h-5" />
                    <span>提交成功，我们会尽快联系您</span>
                  </>
                ) : (
                  <>
                    <span>提交申请</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Partners;
