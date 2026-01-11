import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbProps {
  title?: string;
  description?: string;
}

const Breadcrumb = ({ title, description }: BreadcrumbProps) => {
  const location = useLocation();

  const routeMap: Record<string, string> = {
    '/': '首页',
    '/about': '关于我们',
    '/courses': '课程培训',
    '/science': '科普中心',
    '/competitions': '赛事中心',
    '/shop': '周边商城',
    '/news': '新闻动态',
    '/auth': '登录注册',
    '/help': '帮助中心',
    '/contact': '联系我们'
  };

  const pathnames = location.pathname.split('/').filter(x => x);

  const getBreadcrumbName = (path: string) => {
    return routeMap['/' + path] || path;
  };

  return (
    <div className="py-8 border-b border-gray-800">
      <div className="container mx-auto px-4">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
          <Link
            to="/"
            className="flex items-center gap-1 hover:text-cyan-400 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>首页</span>
          </Link>
          {pathnames.map((name, index) => {
            const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
            const isLast = index === pathnames.length - 1;
            return (
              <div key={routeTo} className="flex items-center gap-2">
                <ChevronRight className="w-4 h-4" />
                {isLast ? (
                  <span className="text-cyan-400">{getBreadcrumbName(name)}</span>
                ) : (
                  <Link
                    to={routeTo}
                    className="hover:text-cyan-400 transition-colors"
                  >
                    {getBreadcrumbName(name)}
                  </Link>
                )}
              </div>
            );
          })}
        </nav>

        {/* Page Title */}
        {title && (
          <div className="scroll-reveal">
            <h1 className="text-3xl md:text-4xl font-bold gradient-text mb-2">
              {title}
            </h1>
            {description && (
              <p className="text-gray-400 text-lg">{description}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Breadcrumb;
