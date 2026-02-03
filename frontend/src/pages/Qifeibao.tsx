import { Wrench, Clock, Rocket, ArrowRight, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

const Qifeibao = () => {
  const { t } = useLanguage();

  const features = [
    {
      icon: Wrench,
      title: "功能升级",
      description: "全新界面设计，更加智能的学习体验"
    },
    {
      icon: Clock,
      title: "即将上线",
      description: "预计恢复时间：2026年3月"
    },
    {
      icon: Rocket,
      title: "更多惊喜",
      description: "升级后将带来更多创新功能"
    }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center py-20 px-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_35%,rgba(80,209,255,0.18),transparent_55%),radial-gradient(circle_at_80%_70%,rgba(255,154,179,0.16),transparent_55%)]" />
      </div>

      <div className="container mx-auto max-w-4xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          {/* Animated Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="relative inline-block mb-8"
          >
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-br from-[#50d1ff]/20 to-[#ff9ab3]/20 flex items-center justify-center mx-auto relative">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full border-2 border-dashed border-[#50d1ff]/30"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                className="absolute inset-2 rounded-full border-2 border-dashed border-[#ff9ab3]/30"
              />
              <Wrench className="w-16 h-16 md:w-20 md:h-20 text-[#50d1ff] relative z-10" />
            </div>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-4xl md:text-6xl font-bold mb-6 font-display"
          >
            <span className="gradient-text">起飞宝</span>
          </motion.h1>

          {/* Status Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="inline-flex items-center gap-3 px-6 py-3 glass-effect rounded-full mb-8 border border-[#50d1ff]/30"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            >
              <RefreshCw className="w-5 h-5 text-[#50d1ff]" />
            </motion.div>
            <span className="text-lg font-semibold text-white">
              {t("系统正在优化中", "System Optimization in Progress")}
            </span>
          </motion.div>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-xl text-gray-300 mb-16 max-w-2xl mx-auto leading-relaxed"
          >
            {t(
              "我们正在努力升级起飞宝系统，为您带来更好的使用体验。敬请期待！",
              "We're working hard to upgrade QifeiBao system to bring you a better experience. Stay tuned!"
            )}
          </motion.p>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                className="p-6 rounded-2xl glass-effect border border-white/10 hover:border-[#50d1ff]/30 transition-all group"
              >
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#50d1ff]/20 to-[#ff9ab3]/20 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-7 h-7 text-[#50d1ff]" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/" className="btn-primary flex items-center gap-2">
              {t("返回首页", "Back to Home")}
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/courses" className="px-8 py-4 glass-effect border border-white/15 rounded-full hover:bg-white/10 transition-all">
              {t("探索课程", "Explore Courses")}
            </Link>
          </motion.div>

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="mt-16 p-6 rounded-2xl bg-white/5 border border-white/10 max-w-2xl mx-auto"
          >
            <p className="text-gray-400 mb-2">{t("如有疑问，请联系我们：", "If you have questions, contact us:")}</p>
            <a href="mailto:contact@qifei.com" className="text-[#50d1ff] hover:text-[#ff7a45] transition-colors font-medium">
              contact@qifei.com
            </a>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Qifeibao;
