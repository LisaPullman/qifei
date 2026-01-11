import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2, UserRound, Save, X, Eye, Printer } from 'lucide-react';
import { api, getErrorMessage } from '../services/api';
import { useToast } from '../components/Toast';

interface StudentRecord {
  id: number;
  parentId: number;
  name: string;
  birthDate: string;
  school?: string | null;
  gradeLevel?: number | null;
  photoUrl?: string | null;
  homeAddress?: string | null;
  guardianName?: string | null;
  guardianEmployer?: string | null;
  guardianJobTitle?: string | null;
  guardianPhone?: string | null;
  idNumber?: string | null;
  parent?: {
    id: number;
    name: string;
    phone: string;
  } | null;
}

interface StudentFormState {
  parentId: string;
  name: string;
  birthDate: string;
  school: string;
  gradeLevel: string;
  photoUrl: string;
  homeAddress: string;
  guardianName: string;
  guardianEmployer: string;
  guardianJobTitle: string;
  guardianPhone: string;
  idNumber: string;
}

const emptyForm: StudentFormState = {
  parentId: '',
  name: '',
  birthDate: '',
  school: '',
  gradeLevel: '',
  photoUrl: '',
  homeAddress: '',
  guardianName: '',
  guardianEmployer: '',
  guardianJobTitle: '',
  guardianPhone: '',
  idNumber: ''
};

const formatDateInput = (value?: string | null) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

const AdminPilots = () => {
  const { success, error } = useToast();
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<StudentRecord | null>(null);
  const [viewing, setViewing] = useState<StudentRecord | null>(null);
  const [formState, setFormState] = useState<StudentFormState>(emptyForm);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/students');
      const payload = response.data as any;
      const list = Array.isArray(payload) ? payload : payload?.data || [];
      setStudents(list as StudentRecord[]);
    } catch (err) {
      error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [error]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const filteredStudents = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return students;
    return students.filter((student) => {
      const fields = [
        student.name,
        student.school,
        student.guardianName,
        student.guardianEmployer,
        student.guardianPhone,
        student.parent?.name,
        student.parent?.phone
      ]
        .filter(Boolean)
        .map((value) => String(value).toLowerCase());
      return fields.some((value) => value.includes(keyword));
    });
  }, [students, searchTerm]);

  const handleFormChange = (field: keyof StudentFormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const openCreateForm = () => {
    setEditing(null);
    setFormState(emptyForm);
    setIsFormOpen(true);
  };

  const openEditForm = (student: StudentRecord) => {
    setEditing(student);
    setFormState({
      parentId: student.parentId?.toString() || '',
      name: student.name || '',
      birthDate: formatDateInput(student.birthDate),
      school: student.school || '',
      gradeLevel: student.gradeLevel?.toString() || '',
      photoUrl: student.photoUrl || '',
      homeAddress: student.homeAddress || '',
      guardianName: student.guardianName || '',
      guardianEmployer: student.guardianEmployer || '',
      guardianJobTitle: student.guardianJobTitle || '',
      guardianPhone: student.guardianPhone || '',
      idNumber: student.idNumber || ''
    });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditing(null);
    setFormState(emptyForm);
  };

  const openView = (student: StudentRecord) => {
    setViewing(student);
  };

  const closeView = () => {
    setViewing(null);
  };

  const handlePrint = (student: StudentRecord) => {
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) {
      error('无法打开打印窗口，请检查浏览器弹窗设置');
      return;
    }
    const safe = (value?: string | number | null) => (value ? String(value) : '--');
    const html = `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <title>明星机长成长档案表 - ${safe(student.name)}</title>
    <style>
      body { font-family: \"Noto Sans SC\", \"Microsoft YaHei\", sans-serif; color: #0b1024; margin: 32px; }
      h1 { font-size: 22px; margin-bottom: 8px; }
      .meta { color: #4b5563; font-size: 12px; margin-bottom: 24px; }
      .card { border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px; }
      .grid { display: grid; grid-template-columns: 140px 1fr; gap: 16px; }
      .photo { width: 140px; height: 180px; border-radius: 10px; border: 1px solid #e5e7eb; object-fit: cover; }
      .row { display: grid; grid-template-columns: 140px 1fr; padding: 8px 0; border-bottom: 1px dashed #e5e7eb; }
      .label { color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; }
      .value { font-size: 14px; }
      .section { margin-top: 20px; }
    </style>
  </head>
  <body>
    <h1>明星机长成长档案表</h1>
    <div class="meta">生成时间：${new Date().toLocaleString('zh-CN')}</div>
    <div class="card">
      <div class="grid">
        <img class="photo" src="${safe(student.photoUrl)}" alt="学生照片" />
        <div>
          <div class="row"><div class="label">姓名</div><div class="value">${safe(student.name)}</div></div>
          <div class="row"><div class="label">出生日期</div><div class="value">${safe(formatDateInput(student.birthDate))}</div></div>
          <div class="row"><div class="label">身份证号</div><div class="value">${safe(student.idNumber)}</div></div>
          <div class="row"><div class="label">学校</div><div class="value">${safe(student.school)}</div></div>
          <div class="row"><div class="label">年级</div><div class="value">${safe(student.gradeLevel)}</div></div>
          <div class="row"><div class="label">家庭住址</div><div class="value">${safe(student.homeAddress)}</div></div>
        </div>
      </div>
      <div class="section">
        <div class="row"><div class="label">家长姓名</div><div class="value">${safe(student.guardianName || student.parent?.name)}</div></div>
        <div class="row"><div class="label">家长电话</div><div class="value">${safe(student.guardianPhone || student.parent?.phone)}</div></div>
        <div class="row"><div class="label">工作单位</div><div class="value">${safe(student.guardianEmployer)}</div></div>
        <div class="row"><div class="label">职务</div><div class="value">${safe(student.guardianJobTitle)}</div></div>
      </div>
    </div>
  </body>
</html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  };

  const handleSubmit = async () => {
    if (!formState.name || !formState.birthDate) {
      error('请填写学员姓名和出生日期');
      return;
    }

    const payload = {
      parentId: formState.parentId ? Number(formState.parentId) : undefined,
      name: formState.name.trim(),
      birthDate: formState.birthDate,
      school: formState.school.trim() || undefined,
      gradeLevel: formState.gradeLevel ? Number(formState.gradeLevel) : undefined,
      photoUrl: formState.photoUrl.trim() || undefined,
      homeAddress: formState.homeAddress.trim() || undefined,
      guardianName: formState.guardianName.trim() || undefined,
      guardianEmployer: formState.guardianEmployer.trim() || undefined,
      guardianJobTitle: formState.guardianJobTitle.trim() || undefined,
      guardianPhone: formState.guardianPhone.trim() || undefined,
      idNumber: formState.idNumber.trim() || undefined
    };

    try {
      if (editing) {
        await api.put(`/students/${editing.id}`, payload);
        success('学员信息已更新');
      } else {
        await api.post('/students', payload);
        success('学员已创建');
      }
      closeForm();
      fetchStudents();
    } catch (err) {
      error(getErrorMessage(err));
    }
  };

  const handleDelete = async (student: StudentRecord) => {
    if (!confirm(`确定删除 ${student.name} 的档案吗？`)) return;
    try {
      await api.delete(`/students/${student.id}`);
      success('学员档案已删除');
      fetchStudents();
    } catch (err) {
      error(getErrorMessage(err));
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] pt-24 pb-16">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-400/70">Pilot Archive</p>
            <h1 className="text-3xl md:text-4xl font-bold gradient-text mt-2">
              明星机长档案管理系统
            </h1>
            <p className="text-gray-400 mt-3 max-w-2xl">
              统一管理学员档案、家长信息与联系方式，支持快速检索、维护与更新。
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索学员 / 家长 / 学校"
                className="pl-10 pr-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>
            <button
              onClick={fetchStudents}
              className="px-4 py-2 rounded-full text-sm border border-cyan-400/40 text-cyan-200 hover:bg-cyan-400/10"
            >
              刷新数据
            </button>
            <button
              onClick={openCreateForm}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/30"
            >
              <Plus className="w-4 h-4" />
              新增学员
            </button>
          </div>
        </div>

        <div className="glass-effect rounded-2xl border border-white/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-200">
              <UserRound className="w-5 h-5 text-cyan-400" />
              <span>学员档案</span>
            </div>
            <span className="text-xs text-gray-400">共 {filteredStudents.length} 条</span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-white/5 text-gray-300">
                <tr>
                  <th className="text-left px-6 py-3 font-medium">学员</th>
                  <th className="text-left px-6 py-3 font-medium">学校 / 年级</th>
                  <th className="text-left px-6 py-3 font-medium">家长信息</th>
                  <th className="text-left px-6 py-3 font-medium">联系方式</th>
                  <th className="text-left px-6 py-3 font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-gray-400">
                      数据加载中...
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-gray-500">
                      暂无学员数据
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-white/5 flex items-center justify-center">
                            {student.photoUrl ? (
                              <img
                                src={student.photoUrl}
                                alt={student.name}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                            ) : (
                              <UserRound className="w-6 h-6 text-cyan-400" />
                            )}
                          </div>
                          <div>
                            <div className="text-white font-semibold">{student.name}</div>
                            <div className="text-xs text-gray-400">
                              出生日期：{formatDateInput(student.birthDate) || '--'}
                            </div>
                            <div className="text-xs text-gray-400">
                              身份证：{student.idNumber || '--'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-300">
                        <div>{student.school || '--'}</div>
                        <div className="text-xs text-gray-500">年级：{student.gradeLevel ?? '--'}</div>
                        <div className="text-xs text-gray-500">地址：{student.homeAddress || '--'}</div>
                      </td>
                      <td className="px-6 py-4 text-gray-300">
                        <div>{student.guardianName || '--'}</div>
                        <div className="text-xs text-gray-500">
                          {student.guardianEmployer || '--'}
                        </div>
                        <div className="text-xs text-gray-500">
                          {student.guardianJobTitle || '--'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-300">
                        <div>{student.guardianPhone || student.parent?.phone || '--'}</div>
                        <div className="text-xs text-gray-500">家长：{student.parent?.name || '--'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openView(student)}
                            className="px-3 py-1 rounded-full text-xs bg-white/10 text-gray-200 hover:bg-white/20"
                          >
                            <Eye className="w-3 h-3 inline-block mr-1" />
                            查看
                          </button>
                          <button
                            onClick={() => openEditForm(student)}
                            className="px-3 py-1 rounded-full text-xs bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/40"
                          >
                            <Pencil className="w-3 h-3 inline-block mr-1" />
                            编辑
                          </button>
                          <button
                            onClick={() => handleDelete(student)}
                            className="px-3 py-1 rounded-full text-xs bg-red-500/20 text-red-300 hover:bg-red-500/40"
                          >
                            <Trash2 className="w-3 h-3 inline-block mr-1" />
                            删除
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-3xl glass-effect rounded-2xl border border-white/10 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-semibold text-white">
                  {editing ? '编辑学员档案' : '新增学员档案'}
                </h2>
                <p className="text-sm text-gray-400">完善学员信息，保存后同步到系统。</p>
              </div>
              <button onClick={closeForm} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400">家长用户ID</label>
                <input
                  value={formState.parentId}
                  onChange={(e) => handleFormChange('parentId', e.target.value)}
                  placeholder="管理员可指定"
                  className="mt-2 w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400">学员姓名 *</label>
                <input
                  value={formState.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  className="mt-2 w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400">出生日期 *</label>
                <input
                  type="date"
                  value={formState.birthDate}
                  onChange={(e) => handleFormChange('birthDate', e.target.value)}
                  className="mt-2 w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400">身份证号码</label>
                <input
                  value={formState.idNumber}
                  onChange={(e) => handleFormChange('idNumber', e.target.value)}
                  className="mt-2 w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400">就读学校</label>
                <input
                  value={formState.school}
                  onChange={(e) => handleFormChange('school', e.target.value)}
                  className="mt-2 w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400">年级</label>
                <input
                  value={formState.gradeLevel}
                  onChange={(e) => handleFormChange('gradeLevel', e.target.value)}
                  className="mt-2 w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400">照片地址</label>
                <input
                  value={formState.photoUrl}
                  onChange={(e) => handleFormChange('photoUrl', e.target.value)}
                  className="mt-2 w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400">家庭住址</label>
                <input
                  value={formState.homeAddress}
                  onChange={(e) => handleFormChange('homeAddress', e.target.value)}
                  className="mt-2 w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400">家长姓名</label>
                <input
                  value={formState.guardianName}
                  onChange={(e) => handleFormChange('guardianName', e.target.value)}
                  className="mt-2 w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400">家长电话</label>
                <input
                  value={formState.guardianPhone}
                  onChange={(e) => handleFormChange('guardianPhone', e.target.value)}
                  className="mt-2 w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400">工作单位</label>
                <input
                  value={formState.guardianEmployer}
                  onChange={(e) => handleFormChange('guardianEmployer', e.target.value)}
                  className="mt-2 w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400">职务</label>
                <input
                  value={formState.guardianJobTitle}
                  onChange={(e) => handleFormChange('guardianJobTitle', e.target.value)}
                  className="mt-2 w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                onClick={closeForm}
                className="px-4 py-2 rounded-full text-gray-300 hover:text-white border border-white/10"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                className="flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
              >
                <Save className="w-4 h-4" />
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-3xl glass-effect rounded-2xl border border-white/10 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-semibold text-white">明星机长成长档案表</h2>
                <p className="text-sm text-gray-400">完整学员资料预览，可直接打印。</p>
              </div>
              <button onClick={closeView} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col md:flex-row gap-6">
              <div className="w-40 h-52 rounded-xl overflow-hidden bg-white/5 flex items-center justify-center">
                {viewing.photoUrl ? (
                  <img src={viewing.photoUrl} alt={viewing.name} className="w-full h-full object-cover" />
                ) : (
                  <UserRound className="w-8 h-8 text-cyan-400" />
                )}
              </div>
              <div className="flex-1 grid md:grid-cols-2 gap-4 text-sm text-gray-300">
                <div>
                  <div className="text-xs text-gray-500">姓名</div>
                  <div className="text-white">{viewing.name}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">出生日期</div>
                  <div className="text-white">{formatDateInput(viewing.birthDate) || '--'}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">身份证号</div>
                  <div className="text-white">{viewing.idNumber || '--'}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">学校 / 年级</div>
                  <div className="text-white">
                    {viewing.school || '--'} / {viewing.gradeLevel ?? '--'}
                  </div>
                </div>
                <div className="md:col-span-2">
                  <div className="text-xs text-gray-500">家庭住址</div>
                  <div className="text-white">{viewing.homeAddress || '--'}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">家长姓名</div>
                  <div className="text-white">{viewing.guardianName || viewing.parent?.name || '--'}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">家长电话</div>
                  <div className="text-white">{viewing.guardianPhone || viewing.parent?.phone || '--'}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">工作单位</div>
                  <div className="text-white">{viewing.guardianEmployer || '--'}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">职务</div>
                  <div className="text-white">{viewing.guardianJobTitle || '--'}</div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-8">
              <button
                onClick={() => handlePrint(viewing)}
                className="flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
              >
                <Printer className="w-4 h-4" />
                打印档案
              </button>
              <button
                onClick={closeView}
                className="px-4 py-2 rounded-full text-gray-300 hover:text-white border border-white/10"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPilots;
