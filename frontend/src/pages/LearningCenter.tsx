import { useEffect, useState } from 'react';
import { PlayCircle, ProgressCheck } from 'lucide-react';

import Breadcrumb from '../components/Breadcrumb';
import Loading from '../components/Loading';
import { api } from '../services/api';

const LearningCenter = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await api.get('/courses/my-courses');
        setCourses(response.data);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  return (
    <div className="min-h-screen">
      <Breadcrumb title="学习中心" description="查看已购课程与学习进度" />

      <div className="container mx-auto px-4 py-12">
        {loading ? (
          <Loading />
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {courses.map((item) => (
              <div key={item.id} className="glass-effect rounded-2xl p-6">
                <h3 className="text-xl font-semibold mb-2">{item.course.title}</h3>
                <div className="text-gray-400 text-sm mb-4">{item.course.instructor}</div>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-cyan-400 font-semibold">
                    {item.progressPercentage}% 完成
                  </div>
                  <ProgressCheck className="w-5 h-5 text-cyan-400" />
                </div>
                <button className="btn-primary w-full flex items-center justify-center gap-2">
                  <PlayCircle className="w-5 h-5" />
                  继续学习
                </button>
              </div>
            ))}
            {courses.length === 0 && (
              <div className="glass-effect rounded-2xl p-10 text-center text-gray-400">
                暂无已购课程
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LearningCenter;
