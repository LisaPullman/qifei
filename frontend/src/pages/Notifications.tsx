import { useEffect, useState } from 'react';
import { CheckCircle } from 'lucide-react';

import Breadcrumb from '../components/Breadcrumb';
import Loading from '../components/Loading';
import { api } from '../services/api';

const Notifications = () => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications');
      setNotifications(response.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markRead = async (id: number) => {
    await api.put(`/notifications/${id}/read`);
    fetchNotifications();
  };

  return (
    <div className="min-h-screen">
      <Breadcrumb title="通知与客服" description="查看系统通知与消息" />

      <div className="container mx-auto px-4 py-12">
        {loading ? (
          <Loading />
        ) : (
          <div className="space-y-4">
            {notifications.map((item) => (
              <div key={item.id} className="glass-effect rounded-2xl p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold text-white">{item.title}</div>
                    <div className="text-gray-400 text-sm mt-2">{item.content}</div>
                  </div>
                  {!item.isRead && (
                    <button
                      onClick={() => markRead(item.id)}
                      className="flex items-center gap-2 text-cyan-400 text-sm"
                    >
                      <CheckCircle className="w-4 h-4" />
                      标记已读
                    </button>
                  )}
                </div>
              </div>
            ))}
            {notifications.length === 0 && (
              <div className="glass-effect rounded-2xl p-10 text-center text-gray-400">
                暂无通知
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
