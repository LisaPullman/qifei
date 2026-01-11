import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import Breadcrumb from '../components/Breadcrumb';
import Loading from '../components/Loading';
import { useToast } from '../components/Toast';
import { api } from '../services/api';

const ActivityDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { success, error } = useToast();
  const [activity, setActivity] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivity = async () => {
      if (!id) return;
      try {
        const response = await api.get(`/activities/${id}`);
        setActivity(response.data);
      } finally {
        setLoading(false);
      }
    };
    fetchActivity();
  }, [id]);

  const handleRegister = async () => {
    try {
      await api.post(`/activities/${id}/register`, { contactPhone: '00000000000' });
      success('报名成功');
    } catch (err: any) {
      error(err?.message || '报名失败');
    }
  };

  if (loading) return <Loading />;

  if (!activity) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">活动不存在</div>
    );
  }

  return (
    <div className="min-h-screen">
      <Breadcrumb title={activity.title} description={activity.description} />

      <div className="container mx-auto px-4 py-12">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-cyan-400 mb-6">
          返回
        </button>

        <div className="glass-effect rounded-2xl p-8">
          <h1 className="text-3xl font-bold mb-4">{activity.title}</h1>
          <p className="text-gray-400 mb-6">{activity.description}</p>
          <div className="text-cyan-400 text-lg mb-6">报名费 ¥{activity.fee}</div>
          <button onClick={handleRegister} className="btn-primary">
            立即报名
          </button>
        </div>
      </div>
    </div>
  );
};

export default ActivityDetail;
