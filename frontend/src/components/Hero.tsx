import { useState, useEffect, useMemo } from 'react';
import { ArrowRight, Play, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { companyInfo } from '../data/aircraftData';
import { useLanguage } from '../contexts/LanguageContext';
import VideoModal from './VideoModal';

const Hero = () => {
  const [currentSloganIndex, setCurrentSloganIndex] = useState(0);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const { language, t } = useLanguage();

  useEffect(() => {
    if (!companyInfo.slogans || companyInfo.slogans.length === 0) return;

    const interval = setInterval(() => {
      setCurrentSloganIndex((prev) => (prev + 1) % companyInfo.slogans.length);
    }, 4000); // Change slogan every 4 seconds

    return () => clearInterval(interval);
  }, []);

  // Generate particles once on mount to avoid re-renders
  const particles = useMemo(() =>
    // eslint-disable-next-line react-hooks/purity
    Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      animationDelay: Math.random() * 10,
      animationDuration: 10 + Math.random() * 20,
      scale: Math.random() * 0.5 + 0.5
    })), []);

  return (
    <section className="hero-section hero-dream relative min-h-[90vh] flex items-center overflow-hidden">
      {/* 粒子背景 */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute bg-white/20 rounded-full"
            style={{
              left: `${particle.left}%`,
              top: `${particle.top}%`,
              width: `${particle.scale * 4}px`,
              height: `${particle.scale * 4}px`,
              animation: `float ${particle.animationDuration}s infinite linear`,
              animationDelay: `-${particle.animationDelay}s`
            }}
          />
        ))}
      </div>

      {/* 装饰性光晕 */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#ff9ab3]/20 rounded-full blur-[110px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#50d1ff]/20 rounded-full blur-[110px] pointer-events-none" />

      {/* 内容 */}
      <div className="container mx-auto px-4 relative z-10 pt-20">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-2 px-6 py-2 glass-effect rounded-full mb-8 border border-white/10"
          >
            <Zap className="w-5 h-5 text-sun" />
            <span className="text-sm font-medium text-gray-100 tracking-wide">
              {t("中国领先的航空航天教育平台", "China's Leading Aerospace Education Platform")}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-7xl lg:text-8xl font-bold mb-8 font-display"
          >
            <span className="gradient-text drop-shadow-lg">
              {t(companyInfo.name, companyInfo.englishName)}
            </span>
          </motion.h1>

          <div className="h-24 mb-12 flex items-center justify-center overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.p
                key={currentSloganIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="text-2xl md:text-4xl text-gray-200 font-light tracking-wide px-4"
              >
                {/* Note: Slogans are array, for now just showing Chinese as we don't have full English mapping for them in data yet */}
                {language === 'zh' ? companyInfo.slogans[currentSloganIndex] : "Dream Big, Fly High"}
              </motion.p>
            </AnimatePresence>
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="text-lg text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed hidden md:block"
          >
            {t(companyInfo.tagline, "Let every child fly higher and see further")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-20"
          >
            <button className="btn-primary flex items-center gap-3 px-8 py-4 text-lg group relative overflow-hidden">
              <span className="relative z-10">{t("开始探索", "Start Exploring")}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform relative z-10" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#ff7a45] to-[#50d1ff] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>
            <button
              onClick={() => setIsVideoModalOpen(true)}
              className="flex items-center gap-3 px-8 py-4 glass-effect border border-white/15 rounded-full hover:bg-white/10 transition-all text-lg group"
            >
              <Play className="w-5 h-5 text-accent fill-current group-hover:scale-110 transition-transform" />
              <span>{t("观看宣传片", "Watch Video")}</span>
            </button>
          </motion.div>

          {/* 统计数据 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 border-t border-white/10 pt-12">
            {companyInfo.achievements.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.8 + index * 0.1 }}
                className="text-center group"
              >
                <div className="text-3xl md:text-4xl font-bold gradient-text mb-2 group-hover:scale-110 transition-transform duration-300">
                  {stat.number}
                </div>
                <div className="text-gray-400 text-sm font-medium tracking-wider uppercase">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* 滚动提示 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2"
      >
        <span className="text-[10px] uppercase tracking-[0.2em] text-gray-500">Scroll</span>
        <div className="w-6 h-10 border-2 border-gray-700 rounded-full flex justify-center pt-2">
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-1.5 h-1.5 bg-accent rounded-full"
          />
        </div>
      </motion.div>

      {/* Video Modal */}
      <VideoModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        videoSrc="/videos/qifei-promo.mp4"
      />
    </section>
  );
};

export default Hero;
