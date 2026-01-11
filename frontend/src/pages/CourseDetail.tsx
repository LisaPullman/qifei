import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BookOpen, Clock, Users } from 'lucide-react';

import Breadcrumb from '../components/Breadcrumb';
import Loading from '../components/Loading';
import { useToast } from '../components/Toast';
import { useAppSelector } from '../hooks/useStore';
import { api } from '../services/api';

const CourseDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { success, error } = useToast();
  const isLoggedIn = useAppSelector((state) => Boolean(state.auth.token));
  const [course, setCourse] = useState<any | null>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        const response = await api.get(`/courses/${id}`);
        setCourse(response.data);
        if (isLoggedIn) {
          const studentRes = await api.get('/students');
          setStudents(studentRes.data);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, isLoggedIn]);

  const handleEnroll = async () => {
    if (!isLoggedIn) {
      navigate('/auth');
      return;
    }
    if (!selectedStudent) {
      error('请选择孩子');
      return;
    }
    try {
      await api.post(`/courses/${id}/enroll`, {
        studentId: Number(selectedStudent),
        contactPhone: '00000000000'
      });
      success('报名成功');
      navigate('/learning');
    } catch (err: any) {
      error(err?.message || '报名失败');
    }
  };

  if (loading) return <Loading />;

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">课程不存在</div>
    );
  }

  return (
    <div className="min-h-screen">
      <Breadcrumb title={course.title} description={course.description} />

      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <img
              src={
                course.coverImage ||
                'https://images.unsplash.com/photo-1517976547714-720226b864c1?w=1200&q=80'
              }
              alt={course.title}
              loading="lazy"
              className="w-full h-[420px] object-cover rounded-3xl"
            />
          </div>
          <div className="space-y-6">
            <h1 className="text-3xl font-bold">{course.title}</h1>
            <p className="text-gray-400">{course.description}</p>
            <div className="flex items-center gap-6 text-gray-300">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                {course.durationHours} 课时
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-cyan-400" />
                {course.instructor}
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-cyan-400" />
                {course.type}
              </div>
            </div>
            <div className="text-3xl font-bold text-cyan-400">¥{course.price}</div>

            {isLoggedIn && (
              <div>
                <label className="block text-sm text-gray-400 mb-2">选择孩子</label>
                <select
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-gray-700 rounded-xl text-white"
                >
                  <option value="" className="bg-gray-900">
                    请选择
                  </option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id} className="bg-gray-900">
                      {student.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button onClick={handleEnroll} className="btn-primary w-full">
              立即报名
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
