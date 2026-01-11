import { useState } from 'react';
import {
  ShoppingBag,
  Settings,
  Bell,
  TrendingUp,
  Package,
  ClipboardCheck,
  Plane,
  Award,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppSelector } from '../hooks/useStore';
import { useAuth } from '../hooks/useAuth';
import logo from '../assets/LOGO.png';

const Admin = () => {
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const { logout: handleLogout } = useAuth();
  const [activeTab, setActiveTab] = useState<'pilot' | 'shop'>('pilot');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { id: 'pilot', label: '明星机长档案管理', icon: <Plane className="w-5 h-5" /> },
    { id: 'shop', label: '电子商城管理', icon: <ShoppingBag className="w-5 h-5" /> }
  ];

  // 明星机长档案管理内容
  const PilotAssistant = () => (
    <div className="space-y-6">
      <div className="glass-effect rounded-2xl p-6">
        <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
          <Award className="w-6 h-6 text-cyan-400" />
          明星机长档案管理
        </h3>

        {/* 档案概览 */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {[
            { level: '在档机长', count: 156, color: 'bg-cyan-400' },
            { level: '训练中', count: 89, color: 'bg-blue-400' },
            { level: '已结业', count: 45, color: 'bg-purple-400' },
            { level: '明星机长', count: 12, color: 'bg-yellow-400' }
          ].map((item) => (
            <div key={item.level} className="bg-white/5 rounded-xl p-4 text-center">
              <div className={`w-12 h-12 ${item.color} rounded-full mx-auto mb-3 flex items-center justify-center`}>
                <Plane className="w-6 h-6 text-white" />
              </div>
              <div className="text-2xl font-bold mb-1">{item.count}</div>
              <div className="text-sm text-gray-400">{item.level}</div>
            </div>
          ))}
        </div>

        {/* 重点档案 */}
        <div className="space-y-4">
          <h4 className="font-semibold text-lg">重点档案</h4>
          {[
            { name: '张三', course: '歼20模拟驾驶', progress: 85, status: '训练中' },
            { name: '李四', course: '航空知识基础', progress: 100, status: '已结业' },
            { name: '王五', course: '无人机操作', progress: 45, status: '训练中' }
          ].map((student, index) => (
            <div key={index} className="bg-white/5 rounded-lg p-4 flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{student.name}</span>
                  <span className="text-sm text-gray-400">{student.course}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${student.progress === 100 ? 'bg-green-400' : 'bg-cyan-400'}`}
                    style={{ width: `${student.progress}%` }}
                  />
                </div>
              </div>
              <div className="ml-4 text-right">
                <span className={`text-sm px-3 py-1 rounded-full ${
                  student.status === '已结业' ? 'bg-green-400/20 text-green-400' : 'bg-cyan-400/20 text-cyan-400'
                }`}>
                  {student.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // 电子商城管理内容
  const ShopManagement = () => (
    <div className="space-y-6">
      <div className="glass-effect rounded-2xl p-6">
        <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
          <Package className="w-6 h-6 text-cyan-400" />
          电子商城后台管理
        </h3>

        {/* 商城统计 */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {[
            { label: '在售商品', value: '156', change: '+5', icon: <Package className="w-5 h-5" /> },
            { label: '待处理订单', value: '23', change: '', icon: <ClipboardCheck className="w-5 h-5" /> },
            { label: '本月销售额', value: '¥89,500', change: '+15%', icon: <TrendingUp className="w-5 h-5" /> },
            { label: '库存预警', value: '8', change: '-2', icon: <ShoppingBag className="w-5 h-5" /> }
          ].map((item) => (
            <div key={item.label} className="bg-white/5 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 bg-cyan-400/10 rounded-lg text-cyan-400">
                  {item.icon}
                </div>
                {item.change && (
                  <span className={`text-xs px-2 py-1 rounded ${
                    item.change.startsWith('+') ? 'bg-green-400/20 text-green-400' : 'bg-red-400/20 text-red-400'
                  }`}>
                    {item.change}
                  </span>
                )}
              </div>
              <div className="text-2xl font-bold mb-1">{item.value}</div>
              <div className="text-sm text-gray-400">{item.label}</div>
            </div>
          ))}
        </div>

        {/* 最近订单 */}
        <div>
          <h4 className="font-semibold text-lg mb-4">最近订单</h4>
          <div className="space-y-3">
            {[
              { id: 'ORD-2026-001', customer: '张三', items: '歼20模型 x1', amount: '¥299', status: '待发货' },
              { id: 'ORD-2026-002', customer: '李四', items: '航空书籍套装 x1', amount: '¥158', status: '已发货' },
              { id: 'ORD-2026-003', customer: '王五', items: '无人机配件 x3', amount: '¥567', status: '已完成' }
            ].map((order) => (
              <div key={order.id} className="bg-white/5 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <div className="font-medium">{order.id}</div>
                  <div className="text-sm text-gray-400">{order.customer} - {order.items}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{order.amount}</div>
                  <span className={`text-xs px-2 py-1 rounded ${
                    order.status === '待发货' ? 'bg-yellow-400/20 text-yellow-400' :
                    order.status === '已发货' ? 'bg-blue-400/20 text-blue-400' :
                    'bg-green-400/20 text-green-400'
                  }`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 快捷操作 */}
        <div className="mt-8 grid md:grid-cols-3 gap-4">
          <button className="bg-white/5 hover:bg-white/10 rounded-xl p-4 text-left transition-colors">
            <ShoppingBag className="w-6 h-6 text-cyan-400 mb-2" />
            <div className="font-medium">商品管理</div>
            <div className="text-sm text-gray-400">添加、编辑商品</div>
          </button>
          <button className="bg-white/5 hover:bg-white/10 rounded-xl p-4 text-left transition-colors">
            <ClipboardCheck className="w-6 h-6 text-purple-400 mb-2" />
            <div className="font-medium">订单处理</div>
            <div className="text-sm text-gray-400">查看、处理订单</div>
          </button>
          <button className="bg-white/5 hover:bg-white/10 rounded-xl p-4 text-left transition-colors">
            <Settings className="w-6 h-6 text-green-400 mb-2" />
            <div className="font-medium">商城设置</div>
            <div className="text-sm text-gray-400">配置商城参数</div>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a1a]">
      {/* Header */}
      <header className="glass-effect border-b border-gray-800 fixed top-0 left-0 right-0 z-40">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link to="/" className="flex items-center gap-3 group">
              <div className="relative w-14 h-14 overflow-hidden rounded-xl ring-3 ring-cyan-400/40 shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all duration-300 group-hover:shadow-[0_0_35px_rgba(6,182,212,0.7)] group-hover:ring-cyan-400/70 group-hover:scale-105">
                <img src={logo} alt="Qifei Logo" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/20 to-purple-400/20 pointer-events-none" />
              </div>
              <div>
                <h1 className="text-lg font-bold gradient-text">后台管理系统</h1>
                <p className="text-xs text-gray-400">欢迎回来，{user?.name || '管理员'}</p>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-white/10 rounded-lg transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-400 rounded-full"></span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-400/10 text-red-400 rounded-lg hover:bg-red-400/20 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>退出</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex pt-16">
        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="w-64 fixed left-0 top-16 bottom-0 glass-effect border-r border-gray-800 overflow-y-auto">
            <nav className="p-4 space-y-2">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as 'pilot' | 'shop')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === item.id
                      ? 'bg-cyan-400/20 text-cyan-400'
                      : 'hover:bg-white/10 text-gray-400'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </aside>
        )}

        {/* Main Content */}
        <main className={`flex-1 p-8 transition-all ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
          {/* 明星机长档案管理 */}
          {activeTab === 'pilot' && <PilotAssistant />}

          {/* 电子商城管理 */}
          {activeTab === 'shop' && <ShopManagement />}
        </main>
      </div>
    </div>
  );
};

export default Admin;
