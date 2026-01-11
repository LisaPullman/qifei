import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import Breadcrumb from '../components/Breadcrumb';
import Loading from '../components/Loading';
import { api } from '../services/api';

const Activities = () => {
  const navigate = useNavigate();
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await api.get('/activities');
        setActivities(response.data);
      } finally {
        setLoading(false);
      }
    };
    fetchActivities();
  }, []);

  return (
    <div className="min-h-screen">
      <Breadcrumb title="活动" description="查看最新活动并报名" />

      <div className="container mx-auto px-4 py-12">
        {loading ? (
          <Loading />
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {activities.map((activity) => (
              <div key={activity.id} className="glass-effect rounded-2xl p-6">
                <h3 className="text-xl font-semibold mb-2">{activity.title}</h3>
                <p className="text-gray-400 text-sm mb-4">{activity.description}</p>
                <button
                  onClick={() => navigate(`/activities/${activity.id}`)}
                  className="btn-primary"
                >
                  查看详情
                </button>
              </div>
            ))}
            {activities.length === 0 && (
              <div className="glass-effect rounded-2xl p-10 text-center text-gray-400">暂无活动</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Activities;
