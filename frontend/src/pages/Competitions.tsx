import { useEffect, useState } from 'react';
import { Calendar, MapPin, Users, Trophy, Medal, Newspaper, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import Loading from '../components/Loading';
import EventRegistrationCTA from '../components/event/EventRegistrationCTA';
import { api } from '../services/api';

const Competitions = () => {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'reports' | 'honors'>('upcoming');
  const navigate = useNavigate();
  const [competitions, setCompetitions] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [honors, setHonors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [competitionRes, reportRes, honorRes] = await Promise.all([
          api.get('/competitions'),
          api.get('/competitions/reports'),
          api.get('/competitions/honors')
        ]);
        setCompetitions(competitionRes.data);
        setReports(reportRes.data);
        setHonors(honorRes.data);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen pt-24 pb-16">
      {/* 英雄区域 */}
      <section className="relative py-20 animated-gradient">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="gradient-text">赛事中心</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              参加航空航天竞赛，展示你的才华
            </p>
          </div>
        </div>
      </section>

      {/* 标签页 */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${
                activeTab === 'upcoming'
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
                  : 'glass-effect text-gray-400 hover:text-white'
              }`}
            >
              <Calendar className="w-5 h-5" />
              赛事报名
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${
                activeTab === 'reports'
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
                  : 'glass-effect text-gray-400 hover:text-white'
              }`}
            >
              <Newspaper className="w-5 h-5" />
              赛后战报
            </button>
            <button
              onClick={() => setActiveTab('honors')}
              className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${
                activeTab === 'honors'
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
                  : 'glass-effect text-gray-400 hover:text-white'
              }`}
            >
              <Medal className="w-5 h-5" />
              荣誉榜
            </button>
          </div>
        </div>
      </section>

      {/* 赛事报名 */}
      {activeTab === 'upcoming' && (
        <section className="py-12">
          <div className="container mx-auto px-4">
            {/* 参赛单位报名入口（赛事报名模块 V1，spec 10.1：嵌入 tab 顶部 CTA 横幅） */}
            <EventRegistrationCTA />

            {/* 下方保留旧赛事卡片列表（个人报名，与参赛单位报名相互独立） */}
            {loading ? (
              <Loading />
            ) : (
              <div className="grid md:grid-cols-2 gap-8">
                {competitions.map((competition, index) => (
                  <div
                    key={competition.id}
                    className="aircraft-card glass-effect rounded-2xl overflow-hidden scroll-reveal"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="p-8">
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="text-2xl font-bold">{competition.title}</h3>
                        <span className="px-3 py-1 bg-green-500 text-white text-xs font-semibold rounded-full">
                          报名中
                        </span>
                      </div>

                      <p className="text-gray-400 mb-6">{competition.description}</p>

                      <div className="space-y-3 mb-6">
                        <div className="flex items-center gap-3 text-gray-300">
                          <Calendar className="w-5 h-5 text-cyan-400" />
                          <span>{new Date(competition.startDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-3 text-gray-300">
                          <MapPin className="w-5 h-5 text-cyan-400" />
                          <span>{competition.location}</span>
                        </div>
                        <div className="flex items-center gap-3 text-gray-300">
                          <Users className="w-5 h-5 text-cyan-400" />
                          <span>{competition.status}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => navigate(`/competitions/${competition.id}`)}
                        className="btn-primary w-full flex items-center justify-center gap-2"
                      >
                        立即报名
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 赛后战报 */}
      {activeTab === 'reports' && (
        <section className="py-12">
          <div className="container mx-auto px-4">
            {loading ? (
              <Loading />
            ) : (
              <div className="grid md:grid-cols-2 gap-8">
                {reports.map((report, index) => (
                  <div
                    key={report.id}
                    className="aircraft-card glass-effect rounded-2xl overflow-hidden scroll-reveal"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="relative h-56 overflow-hidden">
                      <img
                        src={
                          report.coverImage ||
                          'https://images.unsplash.com/photo-1462536943532-57a629f6cc60?w=800&q=80'
                        }
                        alt={report.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-4 text-sm text-gray-400 mb-3">
                        <span>{new Date(report.endDate).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{report.location}</span>
                      </div>
                      <h3 className="text-xl font-bold mb-3">{report.title}</h3>
                      <p className="text-gray-400 text-sm line-clamp-2">{report.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 荣誉榜 */}
      {activeTab === 'honors' && (
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="glass-effect rounded-3xl overflow-hidden">
                {/* 表头 */}
                <div className="grid grid-cols-12 gap-4 p-6 bg-white/5 text-gray-400 font-semibold">
                  <div className="col-span-1">排名</div>
                  <div className="col-span-3">选手</div>
                  <div className="col-span-5">赛事</div>
                  <div className="col-span-2">分数</div>
                  <div className="col-span-1">勋章</div>
                </div>

                {/* 列表 */}
                {honors.map((honor) => (
                  <div
                    key={honor.id}
                    className="grid grid-cols-12 gap-4 p-6 border-t border-gray-800 hover:bg-white/5 transition-colors items-center"
                  >
                    <div className="col-span-1">
                      {honor.rank === 1 && <Medal className="w-6 h-6 text-yellow-400" />}
                      {honor.rank === 2 && <Medal className="w-6 h-6 text-gray-400" />}
                      {honor.rank === 3 && <Medal className="w-6 h-6 text-amber-600" />}
                    </div>
                    <div className="col-span-3 flex items-center gap-3">
                      <span className="text-3xl">👨‍🎓</span>
                      <span className="font-semibold">{honor.student?.name || '学员'}</span>
                    </div>
                    <div className="col-span-5 text-gray-400 text-sm">
                      {honor.competition?.title || '赛事'}
                    </div>
                    <div className="col-span-2">
                      <span className="text-2xl font-bold gradient-text">{honor.score}</span>
                    </div>
                    <div className="col-span-1">
                      <Trophy className="w-6 h-6 text-cyan-400" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Competitions;
