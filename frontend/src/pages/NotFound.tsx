import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        {/* 404 Number */}
        <div className="relative mb-8">
          <h1 className="text-[150px] md:text-[200px] font-bold gradient-text leading-none opacity-20">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-6xl md:text-8xl">🚀</div>
          </div>
        </div>

        {/* Message */}
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
          页面飞向了外太空
        </h2>
        <p className="text-gray-400 text-lg mb-8 max-w-md mx-auto">
          您访问的页面可能已经移除、更名或暂时不可用。
          让我们帮您返回地球。
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-6 py-3 glass-effect rounded-full hover:bg-white/10 transition-all group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span>返回上一页</span>
          </button>
          <button
            onClick={() => navigate('/')}
            className="btn-primary flex items-center gap-2 group"
          >
            <Home className="w-5 h-5" />
            <span>回到首页</span>
          </button>
        </div>

        {/* Help Links */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <p className="text-gray-500 text-sm mb-4">您可能在寻找：</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {['课程培训', '科普中心', '赛事中心', '周边商城'].map((item) => (
              <a
                key={item}
                href={`/${item === '课程培训' ? 'courses' : item === '科普中心' ? 'science' : item === '赛事中心' ? 'competitions' : 'shop'}`}
                className="px-4 py-2 text-sm glass-effect rounded-full hover:bg-cyan-400/20 hover:text-cyan-400 transition-all"
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
