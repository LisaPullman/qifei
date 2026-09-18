import { useLanguage } from '../contexts/LanguageContext';

/** 星空点位（相对场景百分比 + 闪烁延迟） */
const STARS = [
  { x: '8%', y: '18%', d: '0s', s: 'w-1 h-1' },
  { x: '16%', y: '62%', d: '1.2s', s: 'w-1.5 h-1.5' },
  { x: '26%', y: '30%', d: '2.1s', s: 'w-1 h-1' },
  { x: '38%', y: '12%', d: '0.6s', s: 'w-1 h-1' },
  { x: '52%', y: '58%', d: '1.8s', s: 'w-1.5 h-1.5' },
  { x: '64%', y: '20%', d: '2.6s', s: 'w-1 h-1' },
  { x: '76%', y: '44%', d: '0.9s', s: 'w-1 h-1' },
  { x: '88%', y: '14%', d: '1.5s', s: 'w-1.5 h-1.5' },
  { x: '94%', y: '52%', d: '2.9s', s: 'w-1 h-1' }
];

/** 货运运输机（侧视，机头朝右） */
const CargoPlane = () => (
  <svg
    viewBox="0 0 260 110"
    className="w-full h-auto drop-shadow-[0_14px_28px_rgba(34,211,238,0.28)]"
    role="img"
    aria-label="Cargo transport aircraft"
  >
    <defs>
      <linearGradient id="shopPlaneBody" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f1f7ff" />
        <stop offset="1" stopColor="#a9c6e6" />
      </linearGradient>
    </defs>

    {/* 平尾 */}
    <rect x="18" y="14" width="46" height="7" rx="3.5" fill="#8fb2d6" />
    {/* 垂尾 */}
    <path d="M44 56 L31 18 L47 18 L61 56 Z" fill="#c3d9f2" />
    <path d="M36.5 34 L33.5 20 L40 20 L42.2 34 Z" fill="#22d3ee" opacity="0.85" />
    {/* 机身（尾部上翘的货运构型） */}
    <path
      d="M62 55 H198 C214 55 226 61 231 69 C233 74 228 80 219 81 L94 81 C76 81 66 74 62 64 Z"
      fill="url(#shopPlaneBody)"
    />
    {/* 驾驶舱风挡 */}
    <path d="M201 58 L210 58 C217 60 222 64 225 68 L201 68 Z" fill="#16324f" />
    {/* 舷窗 */}
    <circle cx="176" cy="63" r="2" fill="#1e3a5f" />
    <circle cx="185" cy="63" r="2" fill="#1e3a5f" />
    <circle cx="194" cy="63" r="2" fill="#1e3a5f" />
    {/* 货舱门与货箱标线 */}
    <rect x="96" y="60" width="30" height="16" rx="3" fill="none" stroke="#7ea6cf" strokeWidth="1.5" strokeDasharray="4 3" />
    <rect x="134" y="60" width="40" height="16" rx="3" fill="none" stroke="#7ea6cf" strokeWidth="1.5" />
    {/* 机翼（侧视） */}
    <rect x="102" y="41" width="74" height="13" rx="6.5" fill="#7fa7d0" />
    {/* 发动机 */}
    <rect x="116" y="50" width="15" height="17" rx="4" fill="#5f89b6" />
    <rect x="146" y="50" width="15" height="17" rx="4" fill="#5f89b6" />
    <ellipse cx="129" cy="58.5" rx="2.2" ry="5" fill="#16324f" />
    <ellipse cx="159" cy="58.5" rx="2.2" ry="5" fill="#16324f" />
    {/* 机身饰带 */}
    <path d="M66 71 H216" stroke="#22d3ee" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
    {/* 尾部防撞信标 */}
    <circle className="shop-beacon" cx="33" cy="15" r="3" fill="#f87171" />
  </svg>
);

const Shop = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen pt-24 pb-16">
      {/* 英雄区域 */}
      <section className="relative py-20 animated-gradient">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="gradient-text">{t('周边商城', 'Shop')}</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              {t('精选航空航天周边商品', 'Featured Aerospace Merchandise')}
            </p>
          </div>
        </div>
      </section>

      {/* 货品在途 · 上线预告动画 */}
      <section className="container mx-auto px-4">
        <div className="shop-scene relative h-[340px] md:h-[400px] rounded-3xl glass-effect overflow-hidden">
          {/* 星空 */}
          {STARS.map((star, i) => (
            <span
              key={i}
              className={`shop-star absolute ${star.s} rounded-full bg-white`}
              style={{ left: star.x, top: star.y, animationDelay: star.d }}
            />
          ))}

          {/* 底部地平线辉光 */}
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-cyan-500/10 to-transparent pointer-events-none" />

          {/* 漂移云层 */}
          <div className="shop-cloud-1 absolute top-[44%] w-44 h-11 rounded-full bg-white/[0.06] blur-md" />
          <div className="shop-cloud-2 absolute top-[18%] w-28 h-8 rounded-full bg-white/[0.05] blur-md" />
          <div className="shop-cloud-3 absolute top-[56%] w-56 h-12 rounded-full bg-white/[0.04] blur-lg" />

          {/* 运输机（横穿 + 起伏 + 航迹） */}
          <div className="shop-fly absolute top-[26%] left-0 w-40 md:w-52">
            <div className="shop-bob relative">
              <div
                className="shop-trail absolute right-full top-1/2 -translate-y-1/2 w-48 md:w-72 h-[2px]"
                style={{
                  maskImage: 'linear-gradient(to right, transparent, black 80%)',
                  WebkitMaskImage: 'linear-gradient(to right, transparent, black 80%)'
                }}
              />
              <CargoPlane />
            </div>
          </div>

          {/* 提示文案 */}
          <div className="absolute inset-x-0 bottom-7 md:bottom-9 px-6 text-center">
            <span className="shop-rise inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-effect text-[11px] md:text-xs tracking-[0.3em] text-cyan-300 font-mono">
              <span className="shop-beacon w-2 h-2 rounded-full bg-cyan-400" />
              CARGO IN TRANSIT
            </span>
            <h2 className="shop-rise shop-rise-2 mt-4 text-xl md:text-3xl font-bold">
              <span className="gradient-text">
                {t('我们准备的货品还在运输机上', 'Our goods are still on the cargo plane')}
              </span>
            </h2>
            <p className="shop-rise shop-rise-3 mt-3 text-gray-400 text-sm md:text-base inline-flex items-center justify-center">
              {t('稍后会上线', 'Launching soon')}
              <span className="shop-dot ml-2 inline-flex items-end gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span className="shop-dot-2 w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span className="shop-dot-3 w-1.5 h-1.5 rounded-full bg-cyan-400" />
              </span>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Shop;
