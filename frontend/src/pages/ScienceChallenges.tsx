import { useState, useEffect } from 'react';
import { Trophy, Target, Clock, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import Breadcrumb from '../components/Breadcrumb';
import Loading from '../components/Loading';
import QuizInterface from '../components/QuizInterface';
import { useToast } from '../components/Toast';
import { api } from '../services/api';

interface Challenge {
  id: number;
  title: string;
  description: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  orderIndex: number;
  questions: Array<{
    question: string;
    options: string[];
    answer: number;
  }>;
  passingScore: number;
}

const ScienceChallenges = () => {
  const navigate = useNavigate();
  const { success, error } = useToast();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [studentId, setStudentId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [challengeRes, studentRes] = await Promise.all([
          api.get('/science/challenges'),
          api.get('/students')
        ]);
        setChallenges(challengeRes.data);
        setStudents(studentRes.data);

        // Auto-select first student if only one
        if (studentRes.data.length === 1) {
          setStudentId(String(studentRes.data[0].id));
        }
      } catch (err: any) {
        error(err?.response?.data?.message || '加载数据失败');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY': return 'from-green-500 to-emerald-500';
      case 'MEDIUM': return 'from-yellow-500 to-orange-500';
      case 'HARD': return 'from-red-500 to-pink-500';
      default: return 'from-cyan-500 to-purple-500';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY': return '入门';
      case 'MEDIUM': return '中级';
      case 'HARD': return '高级';
      default: return '未知';
    }
  };

  const handleStartChallenge = (challenge: Challenge) => {
    if (!studentId) {
      error('请先选择孩子');
      return;
    }
    setSelectedChallenge(challenge);
  };

  const handleQuizComplete = (score: number, passed: boolean) => {
    if (passed) {
      success(`恭喜通过！得分：${score}`);
    }
  };

  const handleExitQuiz = () => {
    setSelectedChallenge(null);
  };

  // Show quiz interface when a challenge is selected
  if (selectedChallenge) {
    return (
      <div className="min-h-screen pt-24 pb-16">
        <div className="container mx-auto px-4">
          <button onClick={handleExitQuiz} className="text-gray-400 hover:text-cyan-400 mb-6 flex items-center gap-2">
            ← 返回列表
          </button>
          <QuizInterface
            challenge={selectedChallenge}
            studentId={Number(studentId)}
            onComplete={handleQuizComplete}
            onExit={handleExitQuiz}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Breadcrumb title="闯关答题" description="挑战航天知识关卡，赢取勋章成就" />

      <div className="container mx-auto px-4 py-12">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-cyan-400 mb-6 flex items-center gap-2">
          ← 返回
        </button>

        {loading ? (
          <Loading />
        ) : (
          <div className="space-y-8">
            {/* Student selection */}
            <div className="glass-effect rounded-2xl p-6">
              <label className="block text-sm text-gray-400 mb-3">
                <span className="flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  选择挑战者
                </span>
              </label>
              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 border border-gray-700 rounded-xl text-white focus:border-cyan-500 focus:outline-none transition-colors"
              >
                <option value="" className="bg-gray-900">
                  请选择孩子
                </option>
                {students.map((student) => (
                  <option key={student.id} value={student.id} className="bg-gray-900">
                    {student.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Challenge list */}
            {challenges.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {challenges.map((challenge) => (
                  <div
                    key={challenge.id}
                    className="glass-effect rounded-2xl p-6 hover:scale-105 transition-all duration-300 group"
                  >
                    {/* Difficulty badge */}
                    <div className="flex items-center justify-between mb-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${getDifficultyColor(challenge.difficulty)} text-white`}>
                        {getDifficultyLabel(challenge.difficulty)}
                      </span>
                      <span className="text-gray-400 text-sm flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {challenge.difficulty === 'EASY' ? '5分钟' : challenge.difficulty === 'MEDIUM' ? '10分钟' : '15分钟'}
                      </span>
                    </div>

                    {/* Title and description */}
                    <h3 className="text-xl font-bold mb-3 group-hover:text-cyan-400 transition-colors">
                      {challenge.title}
                    </h3>
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                      {challenge.description}
                    </p>

                    {/* Stats */}
                    <div className="flex items-center gap-4 mb-6 text-sm text-gray-400">
                      <div className="flex items-center gap-1">
                        <Trophy className="w-4 h-4" />
                        <span>{challenge.questions.length} 题</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Target className="w-4 h-4" />
                        <span>{challenge.passingScore} 分及格</span>
                      </div>
                    </div>

                    {/* Start button */}
                    <button
                      onClick={() => handleStartChallenge(challenge)}
                      disabled={!studentId}
                      className={`w-full py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                        studentId
                          ? 'btn-primary'
                          : 'opacity-50 cursor-not-allowed bg-white/5 text-gray-400'
                      }`}
                    >
                      开始挑战
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-effect rounded-2xl p-16 text-center">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center mx-auto mb-6">
                  <Trophy className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-300">暂无关卡</h3>
                <p className="text-gray-400">敬请期待更多精彩挑战</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ScienceChallenges;
