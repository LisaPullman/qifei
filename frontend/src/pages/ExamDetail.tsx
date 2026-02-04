import { useEffect, useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Award, CheckCircle2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../services/api';

const ExamDetail = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState<'intro' | 'exam' | 'result'>('intro');
  const [studentName, setStudentName] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [questions, setQuestions] = useState<Array<{ id: number; question: string; options: string[] }>>([]);
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    passed: boolean;
    submittedAt: string;
    correctCount: number;
    total: number;
    totalScore?: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const totalQuestions = questions.length || 1;
  const activeQuestion = questions[currentQuestion];

  const [examMeta, setExamMeta] = useState({
    title: 'ASFC飞行学员理论知识考核',
    description: '基于官方题库随机抽取10题，每题10分，80分及格。',
    questionCount: 10,
    passingScore: 80,
    totalScore: 100,
    instructions: [
      '输入姓名后开始答题',
      '随机抽取10道选择题',
      '每题10分，满分100分',
      '80分及格',
      '每题单独页面，左右滑动可切换'
    ]
  });

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const response = await api.get('/exams/asfc/meta');
        const data = response.data;
        if (data && typeof data === 'object') {
          setExamMeta(prev => ({
            ...prev,
            title: data.title ?? prev.title,
            description: data.description ?? prev.description,
            questionCount: Number.isFinite(data.questionCount) ? data.questionCount : prev.questionCount,
            passingScore: Number.isFinite(data.passingScore) ? data.passingScore : prev.passingScore,
            totalScore: Number.isFinite(data.totalScore) ? data.totalScore : prev.totalScore,
            instructions: Array.isArray(data.instructions) && data.instructions.length > 0 ? data.instructions : prev.instructions,
          }));
        }
      } catch {
        // keep fallback meta
      }
    };
    fetchMeta();
  }, []);

  const handleStartExam = async () => {
    setError(null);
    const name = studentName.trim();
    if (!name) {
      setError(t('请输入姓名', 'Please enter your name'));
      return;
    }
    try {
      const response = await api.post('/exams/asfc/start', { name });
      setQuestions(response.data.questions || []);
      if (response.data.exam) {
        const data = response.data.exam;
        setExamMeta(prev => ({
          ...prev,
          title: data.title ?? prev.title,
          description: data.description ?? prev.description,
          questionCount: Number.isFinite(data.questionCount) ? data.questionCount : prev.questionCount,
          passingScore: Number.isFinite(data.passingScore) ? data.passingScore : prev.passingScore,
          totalScore: Number.isFinite(data.totalScore) ? data.totalScore : prev.totalScore,
          instructions: Array.isArray(data.instructions) && data.instructions.length > 0 ? data.instructions : prev.instructions,
        }));
      }
      setAttemptId(response.data.attemptId);
      setStartedAt(response.data.startedAt);
      setAnswers({});
      setCurrentQuestion(0);
      setCurrentView('exam');
    } catch {
      setError(t('获取题目失败，请稍后再试', 'Failed to load questions. Please try again.'));
    }
  };

  const handleAnswer = (questionId: number, answerIndex: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: answerIndex }));
  };

  const handleSubmit = async () => {
    if (!attemptId) return;
    setSubmitting(true);
    setError(null);
    const answersPayload = Object.entries(answers).map(([questionId, index]) => ({
      questionId: Number(questionId),
      option: String.fromCharCode(65 + index),
    }));
    try {
      const response = await api.post('/exams/asfc/submit', {
        attemptId,
        answers: answersPayload,
      });
      setResult({
        score: response.data.score,
        passed: response.data.passed,
        submittedAt: response.data.submittedAt,
        correctCount: response.data.correctCount,
        total: response.data.total,
        totalScore: response.data.totalScore,
      });
      setCurrentView('result');
    } catch {
      setError(t('提交失败，请稍后再试', 'Submission failed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleTouchStart = (event: TouchEvent) => {
    touchStartX.current = event.touches[0].clientX;
    touchStartY.current = event.touches[0].clientY;
  };

  const handleTouchEnd = (event: TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = event.changedTouches[0].clientX - touchStartX.current;
    const dy = event.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx > 0) {
      setCurrentQuestion(prev => Math.max(0, prev - 1));
    } else {
      setCurrentQuestion(prev => Math.min(questions.length - 1, prev + 1));
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= examMeta.passingScore) return 'from-green-500 to-emerald-500';
    return 'from-red-500 to-pink-500';
  };

  const getScoreMessage = (score: number) => {
    if (score >= 90) return { zh: '优秀！', en: 'Excellent!' };
    if (score >= examMeta.passingScore) return { zh: '恭喜通过！', en: 'Passed!' };
    return { zh: '未通过', en: 'Not Passed' };
  };

  return (
    <div className="min-h-screen pt-20 md:pt-24 pb-12 md:pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* 返回按钮 */}
        <button
          onClick={() => navigate('/exams')}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          {t('返回考试列表', 'Back to Exam List')}
        </button>

        {/* 介绍页面 */}
        {currentView === 'intro' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-effect rounded-3xl p-5 sm:p-8 border border-white/10"
          >
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-[#50d1ff]/20 to-[#ff9ab3]/20 mb-6">
                <FileText className="w-10 h-10 text-[#50d1ff]" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold gradient-text mb-4">{examMeta.title}</h1>
              <p className="text-gray-400 text-base sm:text-lg">{examMeta.description}</p>
            </div>

            {/* 考试信息 */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
              <div className="text-center p-4 bg-white/5 rounded-xl">
                <FileText className="w-6 h-6 text-[#50d1ff] mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{examMeta.questionCount}</div>
                <div className="text-sm text-gray-400">{t('道题', 'questions')}</div>
              </div>
              <div className="text-center p-4 bg-white/5 rounded-xl">
                <Award className="w-6 h-6 text-[#ff7a45] mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{examMeta.passingScore}</div>
                <div className="text-sm text-gray-400">{t('分及格', 'points to pass')}</div>
              </div>
              <div className="text-center p-4 bg-white/5 rounded-xl">
                <CheckCircle2 className="w-6 h-6 text-[#50d1ff] mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{examMeta.totalScore}</div>
                <div className="text-sm text-gray-400">{t('满分', 'total')}</div>
              </div>
            </div>

            {/* 考试说明 */}
            <div className="mb-8">
              <h2 className="text-lg sm:text-xl font-bold text-white mb-4">{t('考试说明', 'Exam Instructions')}</h2>
              <ul className="space-y-2">
                {examMeta.instructions.map((instruction, index) => (
                  <li key={index} className="flex items-start gap-3 text-gray-400">
                    <CheckCircle2 className="w-5 h-5 text-[#50d1ff] flex-shrink-0 mt-0.5" />
                    {instruction}
                  </li>
                ))}
              </ul>
            </div>

            {/* 注意事项 */}
            <div className="flex items-start gap-3 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl mb-8">
              <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-yellow-500">
                {t('点击开始考试后将记录开始时间。考试期间请勿刷新或关闭页面。', 'The system will record the start time. Do not refresh or close the page during the exam.')}
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm text-gray-400 mb-2">{t('姓名', 'Name')}</label>
              <input
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder={t('请输入姓名', 'Please enter your name')}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 text-base"
              />
            </div>
            {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

            <button
              onClick={handleStartExam}
              className="w-full btn-primary py-4 text-lg"
            >
              {t('开始考试', 'Start Exam')}
            </button>
          </motion.div>
        )}

        {/* 考试页面 */}
        {currentView === 'exam' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-effect rounded-3xl p-5 sm:p-8 border border-white/10"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            style={{ touchAction: 'pan-y' }}
          >
            {/* 顶部信息栏 */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 sm:mb-8 pb-6 border-b border-white/10">
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-white mb-1">{examMeta.title}</h1>
                <p className="text-sm text-gray-400">
                  {t('第', 'Question')} {currentQuestion + 1} / {questions.length}
                </p>
              </div>
              <div className="w-full sm:w-auto px-4 py-2 rounded-xl bg-white/10 text-white text-sm text-center">
                {t('左右滑动切换题目', 'Swipe left/right to navigate')}
              </div>
            </div>

            {/* 进度条 */}
            <div className="w-full h-2 bg-white/10 rounded-full mb-8 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-[#50d1ff] to-[#ff9ab3]"
                initial={{ width: 0 }}
                animate={{ width: `${((currentQuestion + 1) / totalQuestions) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            {/* 问题 */}
            <div className="mb-8">
              {activeQuestion ? (
                <>
                  <h2 className="text-xl sm:text-2xl font-bold text-white mb-6">
                    {activeQuestion.question}
                  </h2>
                  <div className="space-y-3">
                    {activeQuestion.options.map((option, index) => (
                      <button
                        key={index}
                        onClick={() => handleAnswer(activeQuestion.id, index)}
                        className={`w-full p-4 rounded-xl border text-left transition-all text-base sm:text-lg ${
                          answers[activeQuestion.id] === index
                            ? 'border-[#50d1ff] bg-[#50d1ff]/20 text-white'
                            : 'border-white/10 bg-white/5 text-gray-300 hover:border-white/20 hover:bg-white/10'
                        }`}
                      >
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/10 mr-3 font-bold">
                          {String.fromCharCode(65 + index)}
                        </span>
                        {option}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-gray-400">{t('正在加载题目...', 'Loading questions...')}</p>
              )}
            </div>

            {/* 导航按钮 */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                disabled={currentQuestion === 0 || questions.length === 0}
                className="w-full sm:w-auto px-6 py-3 rounded-xl border border-white/10 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
              >
                <ChevronLeft className="w-4 h-4" />
                {t('上一题', 'Previous')}
              </button>
              {currentQuestion === questions.length - 1 ? (
                <button
                  onClick={handleSubmit}
                  className="w-full sm:w-auto btn-primary px-8 py-3"
                  disabled={submitting}
                >
                  {submitting ? t('提交中...', 'Submitting...') : t('提交答案', 'Submit')}
                </button>
              ) : (
                <button
                  onClick={() => setCurrentQuestion(Math.min(questions.length - 1, currentQuestion + 1))}
                  className="w-full sm:w-auto btn-primary px-8 py-3 flex items-center justify-center gap-2"
                  disabled={questions.length === 0}
                >
                  {t('下一题', 'Next')}
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
            {error && <p className="text-sm text-red-400 mt-4">{error}</p>}
          </motion.div>
        )}

        {/* 结果页面 */}
        {currentView === 'result' && result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-effect rounded-3xl p-8 border border-white/10 text-center"
          >
            <div className="mb-8">
              <div className={`inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-br ${getScoreColor(result.score)} mb-6`}>
                {result.passed ? (
                  <CheckCircle2 className="w-16 h-16 text-white" />
                ) : (
                  <AlertCircle className="w-16 h-16 text-white" />
                )}
              </div>
              <h1 className={`text-4xl font-bold mb-4 bg-gradient-to-r ${getScoreColor(result.score)} bg-clip-text text-transparent`}>
                {result.score.toFixed(0)}分{result.totalScore ? ` / ${result.totalScore}分` : ''}
              </h1>
              <p className="text-2xl text-white mb-2">
                {getScoreMessage(result.score)[language === 'zh' ? 'zh' : 'en']}
              </p>
              <p className="text-gray-400">
                {t('正确', 'Correct')}: {result.correctCount} / {result.total}
              </p>
              {startedAt && (
                <p className="text-gray-500 text-sm mt-2">
                  {t('考试时间', 'Exam time')}: {new Date(result.submittedAt).toLocaleString()}
                </p>
              )}
            </div>

            {/* 操作按钮 */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate('/exams')}
                className="flex-1 px-8 py-4 glass-effect border border-white/15 rounded-full hover:bg-white/10 transition-all"
              >
                {t('返回考试列表', 'Back to Exam List')}
              </button>
              {result.passed && (
                <button
                  onClick={() => navigate('/courses')}
                  className="flex-1 btn-primary"
                >
                  {t('继续学习', 'Continue Learning')}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ExamDetail;
