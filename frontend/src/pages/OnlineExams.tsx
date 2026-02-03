import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, FileText, Clock, Award, Lock, Unlock, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';

interface Exam {
  id: string;
  displayId: string;
  title: string;
  description: string;
  duration: number;
  questionCount: number;
  passingScore: number;
  category: string;
  difficulty: '初级' | '中级' | '高级';
  status: 'available' | 'locked' | 'completed';
  score?: number;
  prerequisites?: number[];
}

const OnlineExams = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // 考试数据
  const exams: Exam[] = useMemo(() => [
    {
      id: 'asfc',
      displayId: 'ASFC',
      title: 'ASFC飞行学员理论知识考核',
      description: '随机抽取10题，每题10分，80分及格，支持手机端左右滑动切题',
      duration: 30,
      questionCount: 10,
      passingScore: 80,
      category: '基础知识',
      difficulty: '初级',
      status: 'available'
    }
  ], []);

  const categories = useMemo(() => {
    const cats = ['ALL', ...new Set(exams.map(e => e.category))];
    return cats;
  }, [exams]);

  // 翻译分类
  const translateCategory = (cat: string) => {
    const translations: Record<string, { zh: string; en: string }> = {
      'ALL': { zh: '全部', en: 'All' },
      '基础知识': { zh: '基础知识', en: 'Basic Knowledge' },
      '专业知识': { zh: '专业知识', en: 'Professional' },
      '专业技能': { zh: '专业技能', en: 'Skills' },
      '法规知识': { zh: '法规知识', en: 'Regulations' },
      '安全知识': { zh: '安全知识', en: 'Safety' },
      '前沿技术': { zh: '前沿技术', en: 'Technology' },
      '综合测试': { zh: '综合测试', en: 'Comprehensive' }
    };
    return translations[cat]?.[language === 'zh' ? 'zh' : 'en'] || cat;
  };

  // 翻译难度
  const translateDifficulty = (diff: string) => {
    const translations: Record<string, { zh: string; en: string }> = {
      '初级': { zh: '初级', en: 'Beginner' },
      '中级': { zh: '中级', en: 'Intermediate' },
      '高级': { zh: '高级', en: 'Advanced' }
    };
    return translations[diff]?.[language === 'zh' ? 'zh' : 'en'] || diff;
  };

  const filteredExams = exams.filter((exam) => {
    const matchesCategory = selectedCategory === 'ALL' || exam.category === selectedCategory;
    const matchesSearch =
      exam.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case '初级': return 'from-green-500 to-emerald-500';
      case '中级': return 'from-yellow-500 to-orange-500';
      case '高级': return 'from-red-500 to-pink-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const handleExamClick = (exam: Exam) => {
    if (exam.status === 'locked') {
      return;
    }
    navigate(`/exams/${exam.id}`);
  };

  return (
    <div className="min-h-screen pt-24 pb-16">
      {/* 英雄区域 */}
      <section className="relative py-20 animated-gradient">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-3 px-6 py-3 glass-effect rounded-full mb-6">
              <FileText className="w-6 h-6 text-[#50d1ff]" />
              <span className="text-lg font-semibold text-white">{t('在线考试中心', 'Online Exam Center')}</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="gradient-text">{t('检验学习成果', 'Test Your Knowledge')}</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
              {t('通过在线考试检验学习成果，获取专业认证', 'Take online exams to verify your learning and get professional certification')}
            </p>

            {/* 搜索框 */}
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  inputMode="search"
                  placeholder={t('搜索考试...', 'Search exams...')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 glass-effect rounded-full focus:outline-none focus:ring-2 focus:ring-cyan-400 text-white"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 考试分类 */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-3 rounded-full font-medium transition-all ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
                    : 'glass-effect text-gray-400 hover:text-white'
                }`}
              >
                {translateCategory(category)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 考试列表 */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExams.map((exam, index) => (
              <motion.div
                key={exam.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleExamClick(exam)}
                className={`relative glass-effect rounded-2xl overflow-hidden border transition-all group ${
                  exam.status === 'locked'
                    ? 'border-gray-700/50 opacity-60 cursor-not-allowed'
                    : 'border-white/10 hover:border-[#50d1ff]/30 cursor-pointer'
                }`}
              >
                {/* 状态标签 */}
                <div className="absolute top-4 right-4 z-10">
                  {exam.status === 'locked' ? (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-700/50 rounded-full">
                      <Lock className="w-4 h-4 text-gray-400" />
                      <span className="text-xs text-gray-400">{t('锁定', 'Locked')}</span>
                    </div>
                  ) : exam.status === 'completed' ? (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/20 rounded-full">
                      <CheckCircle2 className="w-4 h-4 text-green-400" />
                      <span className="text-xs text-green-400">{t('已完成', 'Completed')}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#50d1ff]/20 rounded-full">
                      <Unlock className="w-4 h-4 text-[#50d1ff]" />
                      <span className="text-xs text-[#50d1ff]">{t('可参加', 'Available')}</span>
                    </div>
                  )}
                </div>

                {/* 难度标签 */}
                <div className="absolute top-4 left-4 z-10">
                  <div className={`px-3 py-1.5 bg-gradient-to-r ${getDifficultyColor(exam.difficulty)} rounded-full`}>
                    <span className="text-xs text-white font-medium">{translateDifficulty(exam.difficulty)}</span>
                  </div>
                </div>

                {/* 内容 */}
                <div className="p-6 pt-16">
                  {/* 考试编号 */}
                  <div className="mb-4">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-[#50d1ff]/20 to-[#ff9ab3]/20 text-lg font-bold text-white">
                      {exam.displayId}
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2 line-clamp-2">{exam.title}</h3>
                  <p className="text-gray-400 text-sm mb-4 line-clamp-2">{exam.description}</p>

                  {/* 考试信息 */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Clock className="w-4 h-4" />
                      <span>{exam.duration} {t('分钟', 'minutes')}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <FileText className="w-4 h-4" />
                      <span>{exam.questionCount} {t('道题', 'questions')}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Award className="w-4 h-4" />
                      <span>{t('及格分', 'Passing')}: {exam.passingScore}%</span>
                    </div>
                  </div>

                  {/* 前置条件提示 */}
                  {exam.status === 'locked' && exam.prerequisites && exam.prerequisites.length > 0 && (
                    <div className="flex items-start gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                      <AlertCircle className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-yellow-500">
                        {t('需先完成', 'Complete first')}: 考试 {exam.prerequisites.join(', ')}
                      </p>
                    </div>
                  )}

                  {/* 按钮 */}
                  {exam.status !== 'locked' && (
                    <button className="w-full mt-4 py-3 bg-gradient-to-r from-[#ff7a45] to-[#50d1ff] rounded-xl text-white font-semibold hover:shadow-lg hover:shadow-orange-500/40 transition-all flex items-center justify-center gap-2 group-hover:gap-3">
                      {exam.status === 'completed' ? t('查看成绩', 'View Score') : t('开始考试', 'Start Exam')}
                      <FileText className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* 悬停效果 */}
                {exam.status !== 'locked' && (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#50d1ff]/10 to-[#ff9ab3]/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                )}
              </motion.div>
            ))}
          </div>

          {filteredExams.length === 0 && (
            <div className="text-center py-20">
              <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">{t('没有找到匹配的考试', 'No matching exams found')}</p>
            </div>
          )}
        </div>
      </section>

      {/* 提示信息 */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="glass-effect rounded-2xl p-8 border border-white/10">
              <h3 className="text-xl font-bold text-white mb-6 text-center">
                {t('考试说明', 'Exam Instructions')}
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-[#50d1ff] mb-3">{t('注意事项', 'Notes')}</h4>
                  <ul className="space-y-2 text-sm text-gray-400">
                    <li>• {t('每门考试只有一次机会', 'Each exam can only be taken once')}</li>
                    <li>• {t('考试期间请勿切换窗口', 'Do not switch windows during exam')}</li>
                    <li>• {t('系统会自动记录答题进度', 'Progress is automatically saved')}</li>
                    <li>• {t('考试结束后立即显示成绩', 'Scores shown immediately after exam')}</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-[#ff9ab3] mb-3">{t('解锁条件', 'Unlock Conditions')}</h4>
                  <ul className="space-y-2 text-sm text-gray-400">
                    <li>• {t('按顺序完成考试', 'Complete exams in order')}</li>
                    <li>• {t('前置考试需达到及格分数', 'Pass prerequisite exams')}</li>
                    <li>• {t('完成前置课程', 'Complete prerequisite courses')}</li>
                    <li>• {t('获得相应的学习时长', 'Accumulate study hours')}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default OnlineExams;
