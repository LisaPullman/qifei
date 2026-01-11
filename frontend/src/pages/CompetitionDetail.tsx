import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import Breadcrumb from '../components/Breadcrumb';
import Loading from '../components/Loading';
import { useToast } from '../components/Toast';
import { api } from '../services/api';

const CompetitionDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { success, error } = useToast();
  const [competition, setCompetition] = useState<any | null>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [studentId, setStudentId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        const response = await api.get(`/competitions/${id}`);
        setCompetition(response.data);
        const studentRes = await api.get('/students');
        setStudents(studentRes.data);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleRegister = async () => {
    if (!studentId) {
      error('请选择孩子');
      return;
    }
    try {
      await api.post(`/competitions/${id}/register`, {
        studentId: Number(studentId),
        contactPhone: '00000000000'
      });
      success('报名成功');
    } catch (err: any) {
      error(err?.message || '报名失败');
    }
  };

  if (loading) return <Loading />;

  if (!competition) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">赛事不存在</div>
    );
  }

  return (
    <div className="min-h-screen">
      <Breadcrumb title={competition.title} description={competition.description} />

      <div className="container mx-auto px-4 py-12">
        <button
          onClick={() => navigate(-1)}
          className="text-gray-400 hover:text-cyan-400 mb-6"
        >
          返回
        </button>

        <div className="glass-effect rounded-2xl p-8 space-y-4">
          <h1 className="text-3xl font-bold">{competition.title}</h1>
          <p className="text-gray-400">{competition.description}</p>
          <div className="text-cyan-400 text-lg">报名费 ¥{competition.registrationFee}</div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">选择孩子</label>
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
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

          <button onClick={handleRegister} className="btn-primary w-full">
            立即报名
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompetitionDetail;
