import { useState } from 'react';
import { Plane, Award, Target } from 'lucide-react';
import { aircraftData } from '../data/aircraftData';
import OptimizedImage from './OptimizedImage';

const AircraftShowcase = () => {
  const [selectedAircraft, setSelectedAircraft] = useState(aircraftData[0]);
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  return (
    <section className="py-24 relative">
      <div className="container mx-auto px-4">
        {/* 标题 */}
        <div className="text-center mb-16 scroll-reveal">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 font-display">
            <span className="gradient-text">中国航空装备</span>
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            见证中国航空航天事业的辉煌成就，了解大国重器的科技魅力
          </p>
        </div>

        {/* 主展示区域 */}
        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          {/* 左侧 - 飞机卡片 */}
          <div className="scroll-reveal">
            <div
              className="aircraft-card glass-effect card-dream rounded-3xl overflow-hidden cursor-pointer"
              style={{ borderColor: hoveredId === selectedAircraft.id ? selectedAircraft.accentColor : 'transparent' }}
            >
              <div className="relative h-80 md:h-96">
                <OptimizedImage
                  src={selectedAircraft.image}
                  alt={selectedAircraft.name}
                  className="w-full h-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <h3 className="text-3xl font-bold mb-2">{selectedAircraft.name}</h3>
                  <p className="text-accent text-sm">{selectedAircraft.englishName}</p>
                </div>
              </div>
              <div className="p-6">
                <p className="text-gray-300 leading-relaxed">{selectedAircraft.description}</p>
              </div>
            </div>
          </div>

          {/* 右侧 - 详细信息 */}
          <div className="scroll-reveal" style={{ animationDelay: '0.2s' }}>
            <div className="glass-effect card-dream rounded-3xl p-8 h-full">
              {/* 规格参数 */}
              <div className="mb-8">
                <h4 className="text-xl font-semibold mb-6 flex items-center gap-2">
                  <Target className="w-6 h-6 text-accent" />
                  技术参数
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(selectedAircraft.specs).map(([key, value]) => (
                    <div key={key} className="bg-white/5 rounded-xl p-4 border border-white/10">
                      <div className="text-gray-400 text-sm mb-1">
                        {key === 'length' && '机身长度'}
                        {key === 'wingspan' && '翼展'}
                        {key === 'height' && '机高'}
                        {key === 'maxSpeed' && '最大速度'}
                        {key === 'range' && '航程'}
                        {key === 'engine' && '发动机'}
                        {key === 'payload' && '载重'}
                        {key === 'crew' && '乘员'}
                        {key === 'rotorDiameter' && '旋翼直径'}
                        {key === 'capacity' && '载员'}
                      </div>
                      <div className="text-white font-semibold">{value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 技术特点 */}
              <div>
                <h4 className="text-xl font-semibold mb-6 flex items-center gap-2">
                  <Award className="w-6 h-6 text-sun" />
                  技术特点
                </h4>
                <div className="space-y-3">
                  {selectedAircraft.features.map((feature, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-all border border-white/10"
                    >
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: selectedAircraft.accentColor }}
                      />
                      <span className="text-gray-300">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 底部 - 飞机选择器 */}
        <div className="scroll-reveal" style={{ animationDelay: '0.4s' }}>
          <div className="flex flex-wrap justify-center gap-4">
            {aircraftData.map((aircraft) => (
              <button
                key={aircraft.id}
                onClick={() => setSelectedAircraft(aircraft)}
                onMouseEnter={() => setHoveredId(aircraft.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`group relative px-6 py-4 rounded-2xl transition-all duration-300 ${
                  selectedAircraft.id === aircraft.id
                    ? 'glass-effect ring-2 ring-[#50d1ff]/70'
                    : 'bg-white/5 hover:bg-white/10'
                }`}
                style={{
                  transform: hoveredId === aircraft.id ? 'translateY(-5px)' : 'translateY(0)',
                  borderColor: hoveredId === aircraft.id ? aircraft.accentColor : 'transparent'
                }}
              >
                <div className="flex items-center gap-3">
                  <Plane
                    className="w-6 h-6"
                    style={{ color: aircraft.accentColor }}
                  />
                  <div className="text-left">
                    <div className="font-semibold text-white">{aircraft.name}</div>
                    <div className="text-xs text-gray-400">{aircraft.type}</div>
                  </div>
                </div>
                {selectedAircraft.id === aircraft.id && (
                  <div
                    className="absolute bottom-0 left-0 h-1 rounded-b-2xl transition-all"
                    style={{
                      width: '100%',
                      backgroundColor: aircraft.accentColor
                    }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AircraftShowcase;
