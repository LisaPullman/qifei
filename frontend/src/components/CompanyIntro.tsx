import { Award, Users, Target, BookOpen, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { companyInfo } from '../data/aircraftData';

const CompanyIntro = () => {
  const values = [
    { icon: Award, ...companyInfo.values[0] },
    { icon: Users, ...companyInfo.values[1] },
    { icon: Target, ...companyInfo.values[2] },
    { icon: BookOpen, ...companyInfo.values[3] }
  ];

  return (
    <section className="py-24 relative overflow-hidden section-dream">
      {/* Background Elements */}
      <div className="absolute top-0 right-0 w-1/3 h-full bg-[#50d1ff]/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-1/3 h-full bg-[#ff9ab3]/10 blur-[130px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-4xl mx-auto mb-20"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6 font-display">
            <span className="gradient-text">江苏起飞航空模拟飞行训练中心简介</span>
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-[#ff7a45] to-[#50d1ff] mx-auto rounded-full mb-8" />
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Content - Description */}
          <motion.div
            className="lg:col-span-7"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="glass-effect p-8 md:p-10 rounded-3xl border border-white/10 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-[#ff7a45]/10 to-[#50d1ff]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              <div className="relative z-10 space-y-6 text-gray-300 leading-relaxed text-lg text-justify">
                {companyInfo.description.split('\n\n').map((paragraph, idx) => (
                  <p key={idx} className={idx === 0 ? "intro-dropcap" : ""}>
                    {paragraph.trim()}
                  </p>
                ))}
              </div>

              <div className="mt-10 pt-8 border-t border-white/10">
                <h3 className="text-lg font-semibold mb-6 text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-accent" />
                  战略合作伙伴
                </h3>
                <div className="flex flex-wrap gap-3">
                  {companyInfo.partnerships.map((partner, index) => (
                    <motion.span
                      key={index}
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className="px-4 py-2 bg-white/5 border border-white/10 rounded-full text-sm text-gray-300 hover:text-accent hover:border-white/30 hover:bg-white/10 transition-all cursor-default"
                    >
                      {partner}
                    </motion.span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Content - Values & Mission */}
          <div className="lg:col-span-5 space-y-8">
            {/* Mission & Vision Cards */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="grid sm:grid-cols-2 gap-4"
            >
              <div className="p-6 rounded-2xl bg-gradient-to-br from-[#50d1ff]/10 to-[#1a2f4a]/50 border border-white/10">
                <Target className="w-8 h-8 text-accent mb-4" />
                <h3 className="text-white font-semibold mb-2">使命</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{companyInfo.mission}</p>
              </div>
              <div className="p-6 rounded-2xl bg-gradient-to-br from-[#ff9ab3]/15 to-[#2b1a2d]/50 border border-white/10">
                <Award className="w-8 h-8 text-sun mb-4" />
                <h3 className="text-white font-semibold mb-2">愿景</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{companyInfo.vision}</p>
              </div>
            </motion.div>

            {/* Values Grid */}
            <div className="grid grid-cols-1 gap-4">
              {values.map((value, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="flex items-start gap-4 p-4 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/10 group"
                >
                  <div className="w-12 h-12 rounded-lg bg-gray-800/50 flex items-center justify-center flex-shrink-0 group-hover:bg-white/10 transition-colors">
                    <value.icon className="w-6 h-6 text-gray-400 group-hover:text-accent transition-colors" />
                  </div>
                  <div>
                    <h3 className="text-white font-medium mb-1 group-hover:text-accent transition-colors">{value.title}</h3>
                    <p className="text-sm text-gray-400">{value.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CompanyIntro;
