import { useEffect, useState, useCallback } from 'react';
import { Clock, CheckCircle, XCircle, Trophy, Target, Home, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { useToast } from './Toast';
import { api } from '../services/api';

interface Question {
  question: string;
  options: string[];
  answer: number; // Index of correct answer
}

interface Challenge {
  id: number;
  title: string;
  description: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  passingScore: number;
  questions: Question[];
}

interface QuizInterfaceProps {
  challenge: Challenge;
  studentId: number;
  onComplete: (score: number, passed: boolean) => void;
  onExit: () => void;
}

const QuizInterface: React.FC<QuizInterfaceProps> = ({
  challenge,
  studentId,
  onComplete,
  onExit
}) => {
  const navigate = useNavigate();
  const { success, error: showError } = useToast();

  // Quiz state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes default
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [passed, setPassed] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  // Calculate time based on difficulty
  const getTimeLimit = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY': return 300; // 5 minutes
      case 'MEDIUM': return 600; // 10 minutes
      case 'HARD': return 900; // 15 minutes
      default: return 600;
    }
  };

  useEffect(() => {
    setTimeRemaining(getTimeLimit(challenge.difficulty));
  }, [challenge.difficulty]);

  // Timer
  useEffect(() => {
    if (!hasStarted || showResult) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [hasStarted, showResult]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentQuestion = challenge.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / challenge.questions.length) * 100;
  const questionsAnswered = Object.keys(selectedAnswers).length;

  const handleSelectOption = (optionIndex: number) => {
    if (showResult) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: optionIndex
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < challenge.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const calculateScore = useCallback(() => {
    let correct = 0;
    challenge.questions.forEach((q, index) => {
      if (selectedAnswers[index] === q.answer) {
        correct++;
      }
    });
    return Math.round((correct / challenge.questions.length) * 100);
  }, [selectedAnswers, challenge.questions]);

  const handleSubmit = async () => {
    if (isSubmitting) return;

    // Check if all questions are answered
    if (questionsAnswered < challenge.questions.length && !showResult) {
      showError(`还有 ${challenge.questions.length - questionsAnswered} 道题未完成`);
      return;
    }

    setIsSubmitting(true);

    try {
      const finalScore = calculateScore();
      const isPassed = finalScore >= challenge.passingScore;

      // Submit to backend
      await api.post(`/science/challenges/${challenge.id}/complete`, {
        studentId,
        score: finalScore
      });

      setScore(finalScore);
      setPassed(isPassed);
      setShowResult(true);
      onComplete(finalScore, isPassed);

      if (isPassed) {
        success(`恭喜通过！得分：${finalScore}`);
      } else {
        showError(`未通过，需要 ${challenge.passingScore} 分及格`);
      }
    } catch (err: any) {
      showError(err?.response?.data?.message || '提交失败');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setTimeRemaining(getTimeLimit(challenge.difficulty));
    setShowResult(false);
    setScore(0);
    setPassed(false);
  };

  // Start screen
  if (!hasStarted) {
    return (
      <div className="glass-effect rounded-2xl p-8 max-w-2xl mx-auto">
        <div className="text-center">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center mx-auto mb-6">
            <Target className="w-10 h-10 text-white" />
          </div>

          <h2 className="text-3xl font-bold mb-4 gradient-text">{challenge.title}</h2>
          <p className="text-gray-400 mb-6">{challenge.description}</p>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="glass-effect rounded-xl p-4">
              <div className="text-2xl font-bold gradient-text">{challenge.questions.length}</div>
              <div className="text-gray-400 text-sm">题目数量</div>
            </div>
            <div className="glass-effect rounded-xl p-4">
              <div className="text-2xl font-bold gradient-text">{formatTime(getTimeLimit(challenge.difficulty))}</div>
              <div className="text-gray-400 text-sm">答题时间</div>
            </div>
            <div className="glass-effect rounded-xl p-4">
              <div className="text-2xl font-bold gradient-text">{challenge.passingScore}</div>
              <div className="text-gray-400 text-sm">及格分数</div>
            </div>
          </div>

          <div className="flex gap-4 justify-center">
            <button onClick={onExit} className="px-8 py-3 rounded-xl glass-effect hover:bg-white/10 transition-all">
              返回
            </button>
            <button
              onClick={() => setHasStarted(true)}
              className="btn-primary px-8 py-3 rounded-xl"
            >
              开始答题
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Result screen
  if (showResult) {
    const correctCount = Math.round((score / 100) * challenge.questions.length);

    return (
      <div className="glass-effect rounded-2xl p-8 max-w-2xl mx-auto">
        <div className="text-center">
          <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 ${
            passed
              ? 'bg-gradient-to-br from-green-500 to-emerald-500'
              : 'bg-gradient-to-br from-red-500 to-orange-500'
          }`}>
            {passed ? (
              <Trophy className="w-12 h-12 text-white" />
            ) : (
              <XCircle className="w-12 h-12 text-white" />
            )}
          </div>

          <h2 className={`text-3xl font-bold mb-2 ${passed ? 'text-green-400' : 'text-red-400'}`}>
            {passed ? '恭喜通过！' : '未通过'}
          </h2>
          <p className="text-gray-400 mb-6">
            得分：{score} / 100（{correctCount}/{challenge.questions.length} 题正确）
          </p>

          <div className="glass-effect rounded-xl p-6 mb-8">
            <h3 className="font-semibold mb-4">答题详情</h3>
            <div className="space-y-3">
              {challenge.questions.map((q, index) => {
                const isCorrect = selectedAnswers[index] === q.answer;
                const wasAnswered = selectedAnswers[index] !== undefined;

                return (
                  <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-white/5">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      isCorrect ? 'bg-green-500' : wasAnswered ? 'bg-red-500' : 'bg-gray-600'
                    }`}>
                      {wasAnswered ? (
                        isCorrect ? (
                          <CheckCircle className="w-4 h-4 text-white" />
                        ) : (
                          <XCircle className="w-4 h-4 text-white" />
                        )
                      ) : (
                        <span className="text-white text-xs">{index + 1}</span>
                      )}
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-sm">{q.question}</div>
                      {!isCorrect && wasAnswered && (
                        <div className="text-xs text-gray-400 mt-1">
                          正确答案：{q.options[q.answer]}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-4 justify-center">
            <button onClick={onExit} className="px-6 py-3 rounded-xl glass-effect hover:bg-white/10 transition-all flex items-center gap-2">
              <Home className="w-4 h-4" />
              返回列表
            </button>
            {!passed && (
              <button
                onClick={handleRestart}
                className="btn-primary px-6 py-3 rounded-xl flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                重新挑战
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Quiz screen
  return (
    <div className="glass-effect rounded-2xl p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold">{challenge.title}</h2>
          <p className="text-gray-400 text-sm">
            第 {currentQuestionIndex + 1} / {challenge.questions.length} 题
          </p>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
          timeRemaining < 60 ? 'bg-red-500/20 text-red-400' : 'glass-effect'
        }`}>
          <Clock className="w-5 h-5" />
          <span className="font-mono text-lg">{formatTime(timeRemaining)}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-8">
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-2">
          <span>进度: {Math.round(progress)}%</span>
          <span>已完成: {questionsAnswered}/{challenge.questions.length}</span>
        </div>
      </div>

      {/* Question */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-6">{currentQuestion.question}</h3>

        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedAnswers[currentQuestionIndex] === index;

            return (
              <button
                key={index}
                onClick={() => handleSelectOption(index)}
                className={`w-full p-4 rounded-xl text-left transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-2 border-cyan-500'
                    : 'glass-effect hover:bg-white/10 border-2 border-transparent'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    isSelected
                      ? 'bg-gradient-to-br from-cyan-500 to-purple-500'
                      : 'bg-white/10'
                  }`}>
                    <span className="text-sm font-semibold">{String.fromCharCode(65 + index)}</span>
                  </div>
                  <span className="flex-1">{option}</span>
                  {isSelected && <CheckCircle className="w-5 h-5 text-cyan-400" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
          className={`px-6 py-3 rounded-xl transition-all ${
            currentQuestionIndex === 0
              ? 'opacity-50 cursor-not-allowed glass-effect'
              : 'glass-effect hover:bg-white/10'
          }`}
        >
          上一题
        </button>

        <div className="flex gap-2">
          {challenge.questions.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentQuestionIndex(index)}
              className={`w-8 h-8 rounded-full text-sm transition-all ${
                index === currentQuestionIndex
                  ? 'bg-gradient-to-br from-cyan-500 to-purple-500'
                  : selectedAnswers[index] !== undefined
                  ? 'bg-cyan-500/30'
                  : 'bg-white/10'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>

        <button
          onClick={handleNext}
          disabled={selectedAnswers[currentQuestionIndex] === undefined || isSubmitting}
          className={`px-6 py-3 rounded-xl transition-all ${
            selectedAnswers[currentQuestionIndex] === undefined || isSubmitting
              ? 'opacity-50 cursor-not-allowed'
              : 'btn-primary'
          }`}
        >
          {currentQuestionIndex === challenge.questions.length - 1 ? '提交' : '下一题'}
        </button>
      </div>
    </div>
  );
};

export default QuizInterface;
