import { ArrowRight } from 'lucide-react';
import logo from '../assets/LOGO.png';

const CTASection = () => {
  return (
    <section className="py-24 relative overflow-hidden section-dream">
      <div className="absolute inset-0 hero-dream opacity-70" />
      <div className="container mx-auto px-4 relative z-10">
        <div className="glass-effect card-dream rounded-3xl p-12 md:p-16 text-center scroll-reveal">
          <div className="max-w-3xl mx-auto">
            <div className="flex justify-center mb-8">
              <div className="relative w-32 h-32 rounded-2xl overflow-hidden ring-4 ring-cyan-400/50 shadow-[0_0_40px_rgba(6,182,212,0.6)] animate-pulse-glow">
                <img src={logo} alt="江苏起飞航空模拟飞行训练中心" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/30 to-purple-400/30 pointer-events-none" />
              </div>
            </div>

            <h2 className="text-4xl md:text-5xl font-bold mb-6 font-display">
              <span className="gradient-text">开启你的航空航天之旅</span>
            </h2>

            <p className="text-gray-400 text-lg mb-10 max-w-2xl mx-auto">
              加入起飞航空航天，与志同道合的伙伴一起探索蓝天奥秘，实现飞行梦想
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button className="btn-primary text-lg px-8 py-4 flex items-center gap-2 group">
                立即注册
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="px-8 py-4 glass-effect rounded-full hover:bg-white/10 transition-all text-lg">
                了解更多
              </button>
            </div>

            {/* 统计数据 */}
            <div className="grid grid-cols-3 gap-8 mt-16 pt-12 border-t border-gray-800">
              <div>
                <div className="text-3xl font-bold gradient-text mb-2">98%</div>
                <div className="text-gray-400 text-sm">学员满意度</div>
              </div>
              <div>
                <div className="text-3xl font-bold gradient-text mb-2">100+</div>
                <div className="text-gray-400 text-sm">合作学校</div>
              </div>
              <div>
                <div className="text-3xl font-bold gradient-text mb-2">5年</div>
                <div className="text-gray-400 text-sm">教学经验</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
