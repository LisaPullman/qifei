import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import Breadcrumb from '../components/Breadcrumb';
import Loading from '../components/Loading';
import { api } from '../services/api';

const OrderDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!id) return;
      try {
        const response = await api.get(`/orders/${id}`);
        setOrder(response.data);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) return <Loading />;

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">订单不存在</div>
    );
  }

  return (
    <div className="min-h-screen">
      <Breadcrumb title="订单详情" description={`订单号 ${order.orderNumber}`} />

      <div className="container mx-auto px-4 py-12">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-cyan-400 mb-6">
          返回
        </button>

        <div className="glass-effect rounded-2xl p-8 space-y-4">
          <div className="text-lg font-semibold">订单类型：{order.type}</div>
          <div className="text-gray-400">状态：{order.status}</div>
          <div className="text-cyan-400 text-xl">¥{order.totalAmount}</div>
          <div>
            <h4 className="text-white font-semibold mb-2">订单商品</h4>
            <ul className="text-gray-400 text-sm space-y-1">
              {order.items.map((item: any) => (
                <li key={item.id}>数量 {item.quantity} · 小计 ¥{item.subtotal}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
