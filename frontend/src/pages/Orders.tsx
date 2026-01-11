import { useEffect, useState } from 'react';
import { CreditCard, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

import Breadcrumb from '../components/Breadcrumb';
import Loading from '../components/Loading';
import { api } from '../services/api';

const Orders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      setOrders(response.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handlePay = async (id: number) => {
    await api.post(`/orders/${id}/pay`, { method: 'WECHAT' });
    fetchOrders();
  };

  const handleCancel = async (id: number) => {
    await api.put(`/orders/${id}/cancel`);
    fetchOrders();
  };

  return (
    <div className="min-h-screen">
      <Breadcrumb title="订单中心" description="查看与管理您的订单" />

      <div className="container mx-auto px-4 py-12">
        {loading ? (
          <Loading />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="glass-effect rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-sm text-gray-400">订单号 {order.orderNumber}</div>
                    <div className="text-lg font-semibold text-white">{order.type}</div>
                  </div>
                  <div className="text-cyan-400 font-semibold">¥{order.totalAmount}</div>
                </div>
                <div className="text-gray-400 text-sm mb-4">状态：{order.status}</div>
                <div className="flex gap-3">
                  <Link to={`/orders/${order.id}`} className="px-4 py-2 bg-white/10 rounded-full text-sm">
                    查看详情
                  </Link>
                  {order.status === 'PENDING' && (
                    <button
                      onClick={() => handlePay(order.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full text-sm font-semibold"
                    >
                      <CreditCard className="w-4 h-4" />
                      支付
                    </button>
                  )}
                  {order.status === 'PENDING' && (
                    <button
                      onClick={() => handleCancel(order.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-sm"
                    >
                      <XCircle className="w-4 h-4" />
                      取消
                    </button>
                  )}
                </div>
              </div>
            ))}
            {orders.length === 0 && (
              <div className="glass-effect rounded-2xl p-10 text-center text-gray-400">
                暂无订单
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
