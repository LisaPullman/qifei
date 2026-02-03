import { useEffect, useState } from 'react';
import { Eye, Trophy, Target, Shield, Rocket } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import Loading from '../components/Loading';
import { api } from '../services/api';
import { scienceCategories } from '../data/aircraftData';

const iconMap = {
  defense: <Shield className="w-6 h-6" />,
  space: <Rocket className="w-6 h-6" />,
  quiz: <Target className="w-6 h-6" />
};

const Science = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [content, setContent] = useState<any[]>([]);
  const [challenges, setChallenges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await api.get('/science');
        const challengeResponse = await api.get('/science/challenges');
        setContent(response.data);
        setChallenges(challengeResponse.data);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, []);

  const filteredContent =
    selectedCategory === 'ALL'
      ? content
      : content.filter((item) => item.category === selectedCategory);

  return (
    <div className="min-h-screen pt-24 pb-16">
      {/* 英雄区域 */}
      <section className="relative py-20 animated-gradient">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="gradient-text">科普中心</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              探索航空航天奥秘，学习国防科技知识
            </p>
          </div>
        </div>
      </section>

      {/* 分类选择 */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-6">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-medium transition-all ${selectedCategory === 'ALL'
                ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white scale-105'
                : 'glass-effect text-gray-400 hover:text-white hover:scale-105'
                }`}
            >
              全部内容
            </button>
            {scienceCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(
                  category.name === '国防科普' ? 'DEFENSE' :
                    category.name === '航空航天' ? 'AEROSPACE' : 'CHALLENGE'
                )}
                className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-medium transition-all ${selectedCategory === (category.name === '国防科普' ? 'DEFENSE' :
                  category.name === '航空航天' ? 'AEROSPACE' : 'CHALLENGE')
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white scale-105'
                  : 'glass-effect text-gray-400 hover:text-white hover:scale-105'
                  }`}
              >
                <span className="text-2xl">{iconMap[category.icon as keyof typeof iconMap]}</span>
                <span>{category.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 科普内容列表 */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {loading ? (
            <Loading />
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredContent.map((item: any, index: number) => (
                <div
                  key={item.id}
                  className="aircraft-card glass-effect rounded-2xl overflow-hidden scroll-reveal"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={
                        item.coverImage ||
                        'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?w=800&q=80'
                      }
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 bg-cyan-500 text-white text-xs font-semibold rounded-full">
                        {item.category === 'DEFENSE' && '国防科普'}
                        {item.category === 'AEROSPACE' && '航空航天'}
                        {item.category === 'CHALLENGE' && '闯关答题'}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">{item.content}</p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-gray-400 text-sm">
                        <Eye className="w-4 h-4" />
                        <span>{(item.viewCount || 0).toLocaleString()} 阅读</span>
                      </div>
                      <button
                        onClick={() => navigate(`/science/${item.id}`)}
                        className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-sm font-medium transition-all"
                      >
                        阅读更多
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 闯关答题入口 */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="glass-effect rounded-3xl p-12 text-center scroll-reveal">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center mx-auto mb-6">
                <Trophy className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                <span className="gradient-text">闯关答题</span>
              </h2>
              <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
                通过趣味答题检验学习成果，赢取勋章和证书
              </p>
              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="glass-effect rounded-xl p-6">
                  <div className="text-3xl font-bold gradient-text mb-2">{challenges.length}+</div>
                  <div className="text-gray-400 text-sm">关卡数量</div>
                </div>
                <div className="glass-effect rounded-xl p-6">
                  <div className="text-3xl font-bold gradient-text mb-2">3级</div>
                  <div className="text-gray-400 text-sm">难度等级</div>
                </div>
                <div className="glass-effect rounded-xl p-6">
                  <div className="text-3xl font-bold gradient-text mb-2">10+</div>
                  <div className="text-gray-400 text-sm">勋章成就</div>
                </div>
              </div>
              <button onClick={() => navigate('/science/challenges')} className="btn-primary">
                开始挑战
                <Target className="w-5 h-5 ml-2" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Science;
