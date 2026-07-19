import { Mail, Phone, MapPin, Award, Target } from 'lucide-react';
import { companyInfo, aircraftData } from '../data/aircraftData';

const About = () => {
  return (
    <div className="min-h-screen pt-24 pb-16">
      {/* 英雄区域 */}
      <section className="relative py-20 animated-gradient">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="gradient-text">关于江苏起飞航空模拟飞行训练中心</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              {companyInfo.tagline}
            </p>
          </div>
        </div>
      </section>

      {/* 公司介绍 */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="scroll-reveal">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                <span className="gradient-text">我们的故事</span>
              </h2>
              <p className="text-gray-400 text-lg leading-relaxed mb-6 whitespace-pre-line">
                {companyInfo.description}
              </p>
              <div className="grid grid-cols-2 gap-6">
                <div className="glass-effect rounded-xl p-6">
                  <div className="text-cyan-400 text-3xl font-bold mb-2">2015</div>
                  <div className="text-gray-400 text-sm">成立年份</div>
                </div>
                <div className="glass-effect rounded-xl p-6">
                  <div className="text-cyan-400 text-3xl font-bold mb-2">100+</div>
                  <div className="text-gray-400 text-sm">专业师资</div>
                </div>
              </div>
            </div>
            <div className="scroll-reveal" style={{ animationDelay: '0.2s' }}>
              <div className="glass-effect rounded-3xl p-8">
                <div className="aspect-video rounded-xl overflow-hidden mb-6">
                  <img
                    src="https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=800&q=80"
                    alt="航空航天"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {companyInfo.achievements.map((stat, index) => (
                    <div key={index} className="text-center">
                      <div className="text-2xl font-bold gradient-text">{stat.number}</div>
                      <div className="text-gray-400 text-sm">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 使命愿景 */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="glass-effect rounded-3xl p-8 scroll-reveal">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center mb-6">
                <Target className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">我们的使命</h3>
              <p className="text-gray-400 leading-relaxed">{companyInfo.mission}</p>
            </div>
            <div className="glass-effect rounded-3xl p-8 scroll-reveal" style={{ animationDelay: '0.1s' }}>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-6">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">我们的愿景</h3>
              <p className="text-gray-400 leading-relaxed">{companyInfo.vision}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 核心价值观 */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 scroll-reveal">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="gradient-text">核心价值观</span>
            </h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {companyInfo.values.map((value, index) => (
              <div
                key={index}
                className="feature-card scroll-reveal"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <h3 className="text-xl font-bold mb-3">{value.title}</h3>
                <p className="text-gray-400 text-sm">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 展示装备 */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 scroll-reveal">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="gradient-text">展示装备</span>
            </h2>
            <p className="text-gray-400">了解中国航空航天事业的发展成就</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {aircraftData.slice(0, 6).map((aircraft) => (
              <div
                key={aircraft.id}
                className="aircraft-card glass-effect rounded-2xl overflow-hidden scroll-reveal"
                style={{ animationDelay: `${aircraft.id * 0.1}s` }}
              >
                <div className="relative h-48">
                  <img
                    src={aircraft.image}
                    alt={aircraft.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                  <div className="absolute bottom-4 left-4">
                    <h3 className="text-xl font-bold">{aircraft.name}</h3>
                    <p className="text-cyan-400 text-sm">{aircraft.type}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 联系方式 */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12 scroll-reveal">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                <span className="gradient-text">联系我们</span>
              </h2>
              <p className="text-gray-400">欢迎随时与我们取得联系</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="glass-effect rounded-2xl p-6 text-center scroll-reveal">
                <MapPin className="w-10 h-10 text-cyan-400 mx-auto mb-4" />
                <h3 className="font-semibold mb-2">地址</h3>
                <p className="text-gray-400 text-sm">苏州工业园区星湖街555号<br/>科教区独墅湖影剧院一层至二层</p>
              </div>
              <div className="glass-effect rounded-2xl p-6 text-center scroll-reveal" style={{ animationDelay: '0.1s' }}>
                <Phone className="w-10 h-10 text-cyan-400 mx-auto mb-4" />
                <h3 className="font-semibold mb-2">电话</h3>
                <p className="text-gray-400 text-sm">0512-67282037<br/>19962798265</p>
              </div>
              <div className="glass-effect rounded-2xl p-6 text-center scroll-reveal" style={{ animationDelay: '0.2s' }}>
                <Mail className="w-10 h-10 text-cyan-400 mx-auto mb-4" />
                <h3 className="font-semibold mb-2">邮箱</h3>
                <p className="text-gray-400 text-sm">foxbobby@qq.com</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
