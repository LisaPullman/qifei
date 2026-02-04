import { Plane, Shield, Target } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const Games = () => {
    const { t } = useLanguage();
    const games = [
        {
            id: 1,
            name: {
                zh: "军机连连看",
                en: "Military Aircraft Match"
            },
            description: {
                zh: "认识各种军用飞机，匹配战机型号与特点",
                en: "Learn military aircraft and match jet models with their features"
            },
            icon: <Plane className="w-8 h-8 text-cyan-400" />,
            color: "from-blue-500 to-cyan-500",
            status: {
                zh: "即将推出",
                en: "Coming Soon"
            }
        },
        {
            id: 2,
            name: {
                zh: "国防知识挑战",
                en: "Defense Knowledge Challenge"
            },
            description: {
                zh: "学习国防知识，增强爱国意识，守护蓝天",
                en: "Learn defense knowledge, strengthen patriotism, guard the blue sky"
            },
            icon: <Shield className="w-8 h-8 text-emerald-400" />,
            color: "from-emerald-500 to-teal-500",
            status: {
                zh: "立即开始",
                en: "Play Now"
            }
        },
        {
            id: 3,
            name: {
                zh: "战机模拟射击",
                en: "Combat Simulation"
            },
            description: {
                zh: "体验战机作战训练，提升战术素养",
                en: "Experience combat training and improve tactical skills"
            },
            icon: <Target className="w-8 h-8 text-red-400" />,
            color: "from-red-500 to-orange-500",
            status: {
                zh: "开发中",
                en: "In Development"
            }
        }
    ];

    return (
        <div className="min-h-screen pt-24 pb-16">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-bold mb-6">
                        <span className="gradient-text">{t("军航互动中心", "Military Aviation Interactive")}</span>
                    </h1>
                    <p className="text-xl text-gray-400">
                        {t("体验军航魅力，增强国防意识，传承爱国主义精神", "Experience military aviation, strengthen defense awareness, inherit patriotic spirit")}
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
