import { Gamepad2, Rocket, Trophy } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const Games = () => {
    const { t } = useLanguage();
    const games = [
        {
            id: 1,
            name: {
                zh: "飞行指挥官",
                en: "Flight Commander"
            },
            description: {
                zh: "扮演空中交通管制员，指挥飞机安全起降",
                en: "Step into ATC shoes and guide aircraft through safe takeoff and landing"
            },
            icon: <Rocket className="w-8 h-8 text-cyan-400" />,
            color: "from-blue-500 to-cyan-500",
            status: {
                zh: "即将推出",
                en: "Coming Soon"
            }
        },
        {
            id: 2,
            name: {
                zh: "太空探险家",
                en: "Space Explorer"
            },
            description: {
                zh: "探索太阳系，收集稀有矿石，躲避陨石带",
                en: "Explore the solar system, mine rare ores, and dodge asteroid fields"
            },
            icon: <Gamepad2 className="w-8 h-8 text-purple-400" />,
            color: "from-purple-500 to-pink-500",
            status: {
                zh: "开发中",
                en: "In Development"
            }
        },
        {
            id: 3,
            name: {
                zh: "航空知识问答",
                en: "Aviation Quiz"
            },
            description: {
                zh: "挑战你的航空知识储备，赢取飞行勋章",
                en: "Test your aviation knowledge and earn flight badges"
            },
            icon: <Trophy className="w-8 h-8 text-yellow-400" />,
            color: "from-orange-500 to-red-500",
            status: {
                zh: "立即开始",
                en: "Play Now"
            }
        }
    ];

    return (
        <div className="min-h-screen pt-24 pb-16">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-bold mb-6">
                        <span className="gradient-text">{t("互动游戏中心", "Game Center")}</span>
                    </h1>
                    <p className="text-xl text-gray-400">
                        {t("寓教于乐，在游戏中学习航空航天知识", "Learn aerospace knowledge through play")}
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    {games.map((game) => (
                        <div key={game.id} className="glass-effect rounded-2xl p-8 hover:transform hover:scale-105 transition-all duration-300 relative overflow-hidden group">
                            <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${game.color}`} />

                            <div className="mb-6 bg-white/5 w-16 h-16 rounded-2xl flex items-center justify-center group-hover:bg-white/10 transition-colors">
                                {game.icon}
                            </div>

                            <h3 className="text-2xl font-bold mb-4">{t(game.name.zh, game.name.en)}</h3>
                            <p className="text-gray-400 mb-8 min-h-[48px]">
                                {t(game.description.zh, game.description.en)}
                            </p>

                            <button className={`w-full py-3 rounded-xl font-medium bg-gradient-to-r ${game.color} opacity-90 hover:opacity-100 transition-opacity`}>
                                {t(game.status.zh, game.status.en)}
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Games;
