import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';

import Breadcrumb from '../components/Breadcrumb';
import Loading from '../components/Loading';
import { api } from '../services/api';

const Cart = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = async () => {
    try {
      const response = await api.get('/cart');
      setItems(response.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const removeItem = async (id: number) => {
    await api.delete(`/cart/${id}`);
    fetchCart();
  };

  const submitOrder = async () => {
    await api.post('/orders', {
      type: 'PRODUCT',
      items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      contactPhone: '00000000000'
    });
    fetchCart();
  };

  const total = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);

  return (
    <div className="min-h-screen">
      <Breadcrumb title="购物车" description="确认商品并提交订单" />

      <div className="container mx-auto px-4 py-12">
        {loading ? (
          <Loading />
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="glass-effect rounded-2xl p-6 flex justify-between">
                <div>
                  <div className="text-white font-semibold">{item.product.name}</div>
                  <div className="text-gray-400 text-sm">数量 {item.quantity}</div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-cyan-400">¥{item.product.price}</div>
                  <button onClick={() => removeItem(item.id)} className="text-gray-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {items.length === 0 && (
              <div className="glass-effect rounded-2xl p-10 text-center text-gray-400">
                购物车为空
              </div>
            )}

            {items.length > 0 && (
              <div className="flex items-center justify-between glass-effect rounded-2xl p-6">
                <div className="text-lg text-white">合计 ¥{total}</div>
                <button onClick={submitOrder} className="btn-primary">
                  提交订单
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
