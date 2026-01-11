import { useEffect, useState } from 'react';
import { BookOpen, Calendar, ClipboardList, Plus, Trophy, User } from 'lucide-react';

import Breadcrumb from '../components/Breadcrumb';
import Loading from '../components/Loading';
import { useToast } from '../components/Toast';
import { api } from '../services/api';

const Students = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [details, setDetails] = useState({
    schedule: [],
    attendance: [],
    training: [],
    grades: []
  });
  const [form, setForm] = useState({ name: '', birthDate: '', school: '', gradeLevel: '' });
  const { success, error } = useToast();

  const fetchStudents = async () => {
    try {
      const response = await api.get('/students');
      setStudents(response.data);
      if (response.data.length > 0) {
        setSelectedStudent(response.data[0]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!selectedStudent) return;
      const [scheduleRes, attendanceRes, trainingRes, gradesRes] = await Promise.all([
        api.get(`/students/${selectedStudent.id}/schedule`),
        api.get(`/students/${selectedStudent.id}/attendance`),
        api.get(`/students/${selectedStudent.id}/training`),
        api.get(`/students/${selectedStudent.id}/grades`)
      ]);
      setDetails({
        schedule: scheduleRes.data,
        attendance: attendanceRes.data,
        training: trainingRes.data,
        grades: gradesRes.data
      });
    };
    fetchDetails();
  }, [selectedStudent]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/students', {
        name: form.name,
        birthDate: form.birthDate,
        school: form.school,
        gradeLevel: form.gradeLevel ? Number(form.gradeLevel) : undefined
      });
      success('已添加孩子');
      setForm({ name: '', birthDate: '', school: '', gradeLevel: '' });
      fetchStudents();
    } catch (err: any) {
      error(err?.message || '添加失败');
    }
  };

  return (
    <div className="min-h-screen">
      <Breadcrumb title="我的孩子" description="管理孩子信息与学习记录" />

      <div className="container mx-auto px-4 py-12">
        {loading ? (
          <Loading />
        ) : (
          <div className="grid lg:grid-cols-[320px_1fr] gap-8">
            <div className="glass-effect rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-cyan-400" />
                孩子列表
              </h2>
              <div className="space-y-3">
                {students.map((student) => (
                  <button
                    key={student.id}
                    onClick={() => setSelectedStudent(student)}
                    className={`w-full text-left px-4 py-3 rounded-xl transition-all ${
                      selectedStudent?.id === student.id
                        ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
                        : 'bg-white/5 text-gray-300 hover:bg-white/10'
                    }`}
                  >
                    <div className="font-semibold">{student.name}</div>
                    <div className="text-xs opacity-80">{student.school || '暂无学校信息'}</div>
                  </button>
                ))}
              </div>

              <form onSubmit={handleAddStudent} className="mt-6 space-y-3">
                <div className="text-sm text-gray-400">添加孩子</div>
                <input
                  className="w-full px-3 py-2 bg-white/5 rounded-lg text-sm text-white"
                  placeholder="姓名"
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  required
                />
                <input
                  type="date"
                  className="w-full px-3 py-2 bg-white/5 rounded-lg text-sm text-white"
                  value={form.birthDate}
                  onChange={(e) => setForm((prev) => ({ ...prev, birthDate: e.target.value }))}
                  required
                />
                <input
                  className="w-full px-3 py-2 bg-white/5 rounded-lg text-sm text-white"
                  placeholder="学校"
                  value={form.school}
                  onChange={(e) => setForm((prev) => ({ ...prev, school: e.target.value }))}
                />
                <input
                  className="w-full px-3 py-2 bg-white/5 rounded-lg text-sm text-white"
                  placeholder="年级"
                  value={form.gradeLevel}
                  onChange={(e) => setForm((prev) => ({ ...prev, gradeLevel: e.target.value }))}
                />
                <button className="btn-primary w-full flex items-center justify-center gap-2">
                  <Plus className="w-4 h-4" />
                  添加孩子
                </button>
              </form>
            </div>

            <div className="space-y-6">
              {selectedStudent ? (
                <>
                  <div className="glass-effect rounded-2xl p-6">
                    <h2 className="text-xl font-semibold mb-2">{selectedStudent.name}</h2>
                    <p className="text-gray-400 text-sm">
                      {selectedStudent.school || '暂无学校信息'} · 年级 {selectedStudent.gradeLevel || '-'}
                    </p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="glass-effect rounded-2xl p-6">
                      <div className="flex items-center gap-2 mb-4">
                        <Calendar className="w-5 h-5 text-cyan-400" />
                        课表
                      </div>
                      <ul className="space-y-2 text-sm text-gray-300">
                        {details.schedule.length === 0 && <li>暂无课表</li>}
                        {details.schedule.map((item: any) => (
                          <li key={item.id}>
                            {new Date(item.startTime).toLocaleDateString()} · {item.location}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="glass-effect rounded-2xl p-6">
                      <div className="flex items-center gap-2 mb-4">
                        <ClipboardList className="w-5 h-5 text-cyan-400" />
                        出勤记录
                      </div>
                      <ul className="space-y-2 text-sm text-gray-300">
                        {details.attendance.length === 0 && <li>暂无记录</li>}
                        {details.attendance.map((item: any) => (
                          <li key={item.id}>
                            {new Date(item.attendanceDate).toLocaleDateString()} · {item.status}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="glass-effect rounded-2xl p-6">
                      <div className="flex items-center gap-2 mb-4">
                        <BookOpen className="w-5 h-5 text-cyan-400" />
                        训练记录
                      </div>
                      <ul className="space-y-2 text-sm text-gray-300">
                        {details.training.length === 0 && <li>暂无记录</li>}
                        {details.training.map((item: any) => (
                          <li key={item.id}>
                            {new Date(item.trainingDate).toLocaleDateString()} · {item.content}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="glass-effect rounded-2xl p-6">
                      <div className="flex items-center gap-2 mb-4">
                        <Trophy className="w-5 h-5 text-cyan-400" />
                        成绩
                      </div>
                      <ul className="space-y-2 text-sm text-gray-300">
                        {details.grades.length === 0 && <li>暂无成绩</li>}
                        {details.grades.map((item: any) => (
                          <li key={item.id}>
                            {item.examName} · {item.score}/{item.totalScore}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </>
              ) : (
                <div className="glass-effect rounded-2xl p-10 text-center text-gray-400">
                  请先添加孩子信息
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Students;
