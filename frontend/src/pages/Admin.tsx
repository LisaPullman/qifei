import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { LogOut, RefreshCw, Plus, Edit3, Trash2, X, Upload, ImageIcon, Loader2, Download, FileSpreadsheet, Search } from 'lucide-react';
import { App as AntApp } from 'antd';

import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useAppSelector } from '../hooks/useStore';
import { uploadStudentPhoto } from '../services/upload';
import EventCompetitions from './admin/EventCompetitions';
import EventTeams from './admin/EventTeams';
import EventAudit from './admin/EventAudit';

/** 赛事报名模块子菜单（spec 11.1）：三个独立管理页面 */
const EVENT_SUBMENU = [
  { key: 'event-competitions', label: '赛事配置' },
  { key: 'event-teams', label: '参赛单位' },
  { key: 'event-audit', label: '审计日志' },
] as const;


type FieldType = 'text' | 'number' | 'textarea' | 'select' | 'date' | 'datetime' | 'checkbox' | 'json' | 'image';

type FieldConfig = {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
};

type EntityConfig = {
  key: string;
  label: string;
  endpoint: string;
  columns: string[];
  columnLabels?: Record<string, string>;
  fields: FieldConfig[];
};

type BatchImportResult = {
  successCount: number;
  failedCount: number;
  errors: Array<{ row: number; studentNo: string; message: string }>;
};

const studentImportColumns: Array<[string, string]> = [
  ['学生ID(必填)', 'studentNo'],
  ['姓名(必填)', 'name'],
  ['出生日期(必填)', 'birthDate'],
  ['学校', 'school'],
  ['年级', 'gradeLevel'],
  ['头像URL', 'photoUrl'],
  ['家庭地址', 'homeAddress'],
  ['监护人姓名', 'guardianName'],
  ['监护人单位', 'guardianEmployer'],
  ['监护人职务', 'guardianJobTitle'],
  ['监护人电话', 'guardianPhone'],
  ['证件号', 'idNumber'],
  ['公开头像(是/否)', 'isPublicPhoto'],
];

const toImportCellValue = (value: unknown) => {
  if (value instanceof Date) {
    // Excel dates are calendar values, not instants. Using local getters shifts the
    // date backward in negative UTC offsets (for example Los Angeles).
    const year = value.getUTCFullYear();
    const month = String(value.getUTCMonth() + 1).padStart(2, '0');
    const day = String(value.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return value ?? '';
};

const readStudentImportFile = async (file: File) => {
  const { default: readXlsxFile } = await import('read-excel-file');
  const sheetRows = await readXlsxFile(file);
  if (sheetRows.length < 2) throw new Error('模板中没有可导入的学生数据');

  const headers = sheetRows[0].map((cell) => String(cell ?? '').trim());
  const indexes = new Map(headers.map((header, index) => [header, index]));
  const missing = studentImportColumns
    .slice(0, 3)
    .map(([header]) => header)
    .filter((header) => !indexes.has(header));
  if (missing.length) throw new Error(`模板缺少必填列：${missing.join('、')}`);

  return sheetRows.slice(1)
    .filter((row) => row.some((cell) => cell !== null && cell !== ''))
    .map((row) => Object.fromEntries(studentImportColumns.map(([header, key]) => [
      key,
      toImportCellValue(row[indexes.get(header) ?? -1]),
    ])));
};

const Admin = () => {
  const { logout } = useAuth();
  const { user } = useAppSelector((state) => state.auth);

  const entities: EntityConfig[] = useMemo(() => [
    {
      key: 'students',
      label: '学员信息',
      endpoint: '/admin/students',
      columns: ['studentNo', 'name', 'birthDate', 'school', 'gradeLevel', 'guardianName'],
      columnLabels: {
        studentNo: '学生 ID',
        name: '姓名',
        birthDate: '出生日期',
        school: '学校',
        gradeLevel: '年级',
        guardianName: '监护人',
      },
      fields: [
        { key: 'studentNo', label: '学生 ID', type: 'text', required: true },
        { key: 'name', label: '姓名', type: 'text', required: true },
        { key: 'birthDate', label: '出生日期', type: 'date', required: true },
        { key: 'school', label: '学校', type: 'text' },
        { key: 'gradeLevel', label: '年级', type: 'number' },
        { key: 'photoUrl', label: '学员头像', type: 'image' },
        { key: 'homeAddress', label: '家庭地址', type: 'textarea' },
        { key: 'guardianName', label: '监护人姓名', type: 'text' },
        { key: 'guardianEmployer', label: '监护人单位', type: 'text' },
        { key: 'guardianJobTitle', label: '监护人职务', type: 'text' },
        { key: 'guardianPhone', label: '监护人电话', type: 'text' },
        { key: 'idNumber', label: '证件号', type: 'text' },
      ]
    },
    {
      key: 'exam-questions',
      label: '题库',
      endpoint: '/admin/exam-questions',
      columns: ['id', 'questionText', 'correctOption', 'difficulty', 'points', 'isActive'],
      fields: [
        { key: 'questionText', label: '题目', type: 'textarea', required: true },
        { key: 'optionA', label: '选项A', type: 'text', required: true },
        { key: 'optionB', label: '选项B', type: 'text', required: true },
        { key: 'optionC', label: '选项C', type: 'text', required: true },
        { key: 'correctOption', label: '正确答案', type: 'select', required: true, options: ['A', 'B', 'C'] },
        { key: 'difficulty', label: '难度', type: 'select', options: ['EASY', 'MEDIUM', 'HARD'] },
        { key: 'points', label: '分值', type: 'number' },
        { key: 'explanation', label: '解析', type: 'textarea' },
        { key: 'isActive', label: '是否启用', type: 'checkbox' },
      ]
    },
    {
      key: 'exams',
      label: '考试配置',
      endpoint: '/admin/exams',
      columns: ['id', 'title', 'totalQuestions', 'passingScore', 'durationMinutes', 'isActive'],
      fields: [
        { key: 'title', label: '考试名称', type: 'text', required: true },
        { key: 'description', label: '描述', type: 'textarea' },
        { key: 'totalQuestions', label: '题量', type: 'number' },
        { key: 'durationMinutes', label: '时长(分钟)', type: 'number' },
        { key: 'passingScore', label: '及格分', type: 'number' },
        { key: 'maxAttempts', label: '最大次数', type: 'number' },
        { key: 'isActive', label: '是否启用', type: 'checkbox' },
        { key: 'startDate', label: '开始时间', type: 'datetime' },
        { key: 'endDate', label: '结束时间', type: 'datetime' },
      ]
    },
    {
      key: 'exam-attempts',
      label: '考试记录',
      endpoint: '/admin/exam-attempts',
      columns: ['id', 'studentName', 'score', 'totalScore', 'passed', 'status'],
      fields: [
        { key: 'studentId', label: '学员ID', type: 'number' },
        { key: 'examId', label: '考试ID', type: 'number' },
        { key: 'studentName', label: '学员姓名', type: 'text', required: true },
        { key: 'startedAt', label: '开始时间', type: 'datetime' },
        { key: 'submittedAt', label: '提交时间', type: 'datetime' },
        { key: 'score', label: '得分', type: 'number' },
        { key: 'totalScore', label: '总分', type: 'number' },
        { key: 'passed', label: '是否通过', type: 'checkbox' },
        { key: 'questionIds', label: '题目ID列表(JSON)', type: 'json' },
        { key: 'answers', label: '答题(JSON)', type: 'json' },
        { key: 'durationSeconds', label: '用时(秒)', type: 'number' },
        { key: 'status', label: '状态', type: 'select', options: ['IN_PROGRESS', 'COMPLETED', 'ABANDONED', 'TIMED_OUT'] },
      ]
    },
    {
      key: 'exam-results',
      label: '答题明细',
      endpoint: '/admin/exam-results',
      columns: ['id', 'attemptId', 'questionId', 'selectedOption', 'isCorrect', 'pointsEarned'],
      fields: [
        { key: 'attemptId', label: '考试记录ID', type: 'number', required: true },
        { key: 'questionId', label: '题目ID', type: 'number', required: true },
        { key: 'selectedOption', label: '选择答案', type: 'select', options: ['A', 'B', 'C'] },
        { key: 'isCorrect', label: '是否正确', type: 'checkbox' },
        { key: 'pointsEarned', label: '得分', type: 'number' },
        { key: 'timeSpent', label: '用时(秒)', type: 'number' },
      ]
    },
  ], []);

  const [active, setActive] = useState(entities[0]);
  const [activeEventPage, setActiveEventPage] = useState<string | null>(null);
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<any | null>(null);
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  // image 字段专用：保存待上传的 File + 上传中状态
  const [imageFiles, setImageFiles] = useState<Record<string, File>>({});
  const [imageUploading, setImageUploading] = useState<Record<string, boolean>>({});
  const [batchImporting, setBatchImporting] = useState(false);
  const [batchImportResult, setBatchImportResult] = useState<BatchImportResult | null>(null);
  const [questionKeyword, setQuestionKeyword] = useState('');
  const [appliedQuestionKeyword, setAppliedQuestionKeyword] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(active.endpoint, {
        params: active.key === 'exam-questions' && appliedQuestionKeyword
          ? { keyword: appliedQuestionKeyword }
          : undefined,
      });
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch (err: any) {
      setError(err?.message || '加载失败');
    } finally {
      setLoading(false);
    }
  }, [active.endpoint, active.key, appliedQuestionKeyword]);

  useEffect(() => {
    if (!activeEventPage) loadData();
  }, [loadData, activeEventPage]);

  const handleQuestionSearch = useCallback(() => {
    setAppliedQuestionKeyword(questionKeyword.trim());
  }, [questionKeyword]);

  const clearQuestionSearch = useCallback(() => {
    setQuestionKeyword('');
    setAppliedQuestionKeyword('');
  }, []);

  const openCreate = useCallback(() => {
    setEditingRow(null);
    const initial: Record<string, any> = {};
    active.fields.forEach((f) => {
      if (f.type === 'checkbox') initial[f.key] = false;
      else initial[f.key] = '';
    });
    setFormValues(initial);
    setImageFiles({});
    setImageUploading({});
    setIsModalOpen(true);
  }, [active.fields]);

  const openEdit = useCallback((row: any) => {
    setEditingRow(row);
    const initial: Record<string, any> = {};
    active.fields.forEach((f) => {
      const value = row?.[f.key];
      if (f.type === 'date' && value) {
        initial[f.key] = new Date(value).toISOString().slice(0, 10);
      } else if (f.type === 'datetime' && value) {
        const date = new Date(value);
        const offset = date.getTimezoneOffset();
        const local = new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16);
        initial[f.key] = local;
      } else if (f.type === 'json') {
        initial[f.key] = value ? JSON.stringify(value, null, 2) : '';
      } else if (f.type === 'checkbox') {
        initial[f.key] = Boolean(value);
      } else {
        initial[f.key] = value ?? '';
      }
    });
    setFormValues(initial);
    setImageFiles({});
    setImageUploading({});
    setIsModalOpen(true);
  }, [active.fields]);

  const buildPayload = useCallback((values: Record<string, any>, includeEmpty = false) => {
    const payload: Record<string, any> = {};
    for (const field of active.fields) {
      let value = values[field.key];
      const isEmpty = value === '' || value === null || value === undefined;
      if (isEmpty && !includeEmpty) continue;
      if (field.type === 'number') {
        value = value === '' ? null : Number(value);
      }
      if (field.type === 'checkbox') {
        value = Boolean(value);
      }
      if (field.type === 'date' && value) {
        value = new Date(value).toISOString();
      }
      if (field.type === 'datetime' && value) {
        value = new Date(value).toISOString();
      }
      if (field.type === 'json') {
        if (value === '') {
          value = null;
        } else {
          value = JSON.parse(value);
        }
      }
      payload[field.key] = value;
    }
    return payload;
  }, [active.fields]);

  const handleSubmit = useCallback(async () => {
    setError(null);
    try {
      // 1. 先把已选的图片文件全部上传，把返回的 URL 写回 formValues
      const updatedValues = { ...formValues };
      const pendingFields = Object.entries(imageFiles);
      if (pendingFields.length > 0) {
        for (const [fieldKey, file] of pendingFields) {
          setImageUploading((prev) => ({ ...prev, [fieldKey]: true }));
          try {
            const uploaded = await uploadStudentPhoto(file);
            updatedValues[fieldKey] = uploaded.url;
          } finally {
            setImageUploading((prev) => ({ ...prev, [fieldKey]: false }));
          }
        }
      }

      const payload = buildPayload(updatedValues, !editingRow);
      for (const field of active.fields) {
        if (field.required && (payload[field.key] === undefined || payload[field.key] === null || payload[field.key] === '')) {
          throw new Error(`${field.label}为必填项`);
        }
      }
      if (editingRow) {
        await api.put(`${active.endpoint}/${editingRow.id}`, payload);
      } else {
        await api.post(active.endpoint, payload);
      }
      setIsModalOpen(false);
      setImageFiles({});
      setImageUploading({});
      await loadData();
    } catch (err: any) {
      setError(err?.message || '提交失败');
    }
  }, [active.endpoint, active.fields, formValues, editingRow, buildPayload, loadData, imageFiles]);

  const handleDelete = useCallback(async (row: any) => {
    if (!confirm(`确认删除 ${active.label} ID=${row.id}？`)) return;
    setError(null);
    try {
      await api.delete(`${active.endpoint}/${row.id}`);
      await loadData();
    } catch (err: any) {
      setError(err?.message || '删除失败');
    }
  }, [active.endpoint, active.label, loadData]);

  const handleBatchImport = useCallback(async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError(null);
    setBatchImportResult(null);
    setBatchImporting(true);
    try {
      const rows = await readStudentImportFile(file);
      const response = await api.post<BatchImportResult>('/admin/students/batch-import', { rows });
      setBatchImportResult(response.data);
      await loadData();
    } catch (err: any) {
      setError(err?.message || '批量导入失败');
    } finally {
      setBatchImporting(false);
    }
  }, [loadData]);

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white">
      <header className="border-b border-white/10 bg-black/20 backdrop-blur">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">后台管理</h1>
            <p className="text-sm text-gray-400">欢迎回来，{user?.name || '管理员'}</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={loadData}
              className="px-3 py-2 text-sm rounded-lg bg-white/10 hover:bg-white/20 flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              刷新
            </button>
            <button
              onClick={logout}
              className="px-3 py-2 text-sm rounded-lg bg-red-500/20 text-red-200 hover:bg-red-500/30 flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              退出
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 grid lg:grid-cols-[220px_1fr] gap-6">
        <aside className="bg-white/5 rounded-2xl p-3 h-fit">
          {entities.map((item) => (
            <button
              key={item.key}
              onClick={() => { setActive(item); setActiveEventPage(null); }}
              className={`w-full text-left px-4 py-3 rounded-xl mb-2 transition-colors ${
                active.key === item.key && !activeEventPage ? 'bg-cyan-400/20 text-cyan-200' : 'hover:bg-white/10 text-gray-300'
              }`}
            >
              {item.label}
            </button>
          ))}

          <div className="mt-4 pt-4 border-t border-white/10">
            <p className="px-4 pb-2 text-xs text-gray-500">赛事报名</p>
            {EVENT_SUBMENU.map((item) => (
              <button
                key={item.key}
                onClick={() => { setActiveEventPage(item.key); setActive(entities[0]); }}
                className={`w-full text-left px-4 py-3 rounded-xl mb-2 transition-colors ${
                  activeEventPage === item.key ? 'bg-purple-400/20 text-purple-200' : 'hover:bg-white/10 text-gray-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </aside>

        <section className="bg-white/5 rounded-2xl p-6">
          {activeEventPage === 'event-competitions' && <EventCompetitions />}
          {activeEventPage === 'event-teams' && <EventTeams />}
          {activeEventPage === 'event-audit' && <EventAudit />}
          {!activeEventPage && (
          <>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">{active.label}</h2>
            <div className="flex flex-wrap items-center justify-end gap-2">
              {active.key === 'students' && (
                <>
                  <a
                    href="/templates/student-import-template.xlsx"
                    download
                    className="px-3 py-2 text-sm rounded-lg bg-white/10 text-gray-200 hover:bg-white/20 flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    下载导入模板
                  </a>
                  <label className={`px-3 py-2 text-sm rounded-lg bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30 flex items-center gap-2 ${batchImporting ? 'cursor-wait opacity-60' : 'cursor-pointer'}`}>
                    {batchImporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSpreadsheet className="w-4 h-4" />}
                    {batchImporting ? '正在导入' : '批量导入'}
                    <input
                      type="file"
                      accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                      disabled={batchImporting}
                      onChange={handleBatchImport}
                      className="hidden"
                    />
                  </label>
                </>
              )}
              <button
                onClick={openCreate}
                className="px-3 py-2 text-sm rounded-lg bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500/30 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                新增
              </button>
            </div>
          </div>

          {error && <div className="mb-4 text-sm text-red-300">{error}</div>}
          {active.key === 'students' && batchImportResult && (
            <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${batchImportResult.failedCount ? 'border-amber-300/20 bg-amber-300/10 text-amber-50' : 'border-emerald-300/20 bg-emerald-300/10 text-emerald-50'}`}>
              <p className="font-medium">
                导入完成：成功 {batchImportResult.successCount} 条，失败 {batchImportResult.failedCount} 条。
              </p>
              {batchImportResult.errors.length > 0 && (
                <ul className="mt-2 max-h-32 space-y-1 overflow-auto text-xs text-amber-100">
                  {batchImportResult.errors.map((item) => (
                    <li key={`${item.row}-${item.studentNo}`}>
                      第 {item.row} 行{item.studentNo ? `（${item.studentNo}）` : ''}：{item.message}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {active.key === 'exam-questions' && (
            <div className="mb-4 rounded-xl border border-cyan-300/15 bg-slate-950/30 p-4">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  handleQuestionSearch();
                }}
                className="flex flex-col gap-3 sm:flex-row sm:items-center"
                role="search"
              >
                <label htmlFor="question-bank-keyword" className="sr-only">搜索整个题库</label>
                <div className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-300" />
                  <input
                    id="question-bank-keyword"
                    type="search"
                    maxLength={100}
                    value={questionKeyword}
                    onChange={(event) => setQuestionKeyword(event.target.value)}
                    placeholder="搜索题干、选项、解析或题目分类"
                    className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/10"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-500/25 px-4 py-2.5 text-sm font-medium text-cyan-100 transition hover:bg-cyan-500/35 disabled:cursor-wait disabled:opacity-60"
                >
                  <Search className="h-4 w-4" />
                  搜索题库
                </button>
                {(questionKeyword || appliedQuestionKeyword) && (
                  <button
                    type="button"
                    onClick={clearQuestionSearch}
                    className="rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
                  >
                    清空
                  </button>
                )}
              </form>
              <p className="mt-2 text-xs text-slate-400" aria-live="polite">
                {loading
                  ? (appliedQuestionKeyword ? '正在搜索整个题库…' : '正在加载题库…')
                  : appliedQuestionKeyword
                  ? `关键词“${appliedQuestionKeyword}”共找到 ${rows.length} 道题`
                  : `当前题库共 ${rows.length} 道题`}
              </p>
            </div>
          )}

          <div className="overflow-auto border border-white/10 rounded-xl">
            <table className="min-w-full text-sm">
              <thead className="bg-white/5">
                <tr>
                  {active.columns.map((col) => (
                    <th key={col} className="px-3 py-2 text-left font-medium text-gray-300">
                      {active.columnLabels?.[col] || col}
                    </th>
                  ))}
                  <th className="px-3 py-2 text-left font-medium text-gray-300">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={active.columns.length + 1} className="px-3 py-6 text-center text-gray-400">
                      加载中...
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={active.columns.length + 1} className="px-3 py-6 text-center text-gray-400">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  rows.map((row) => (
                    <tr key={row.id} className="border-t border-white/10">
                      {active.columns.map((col) => (
                        <td key={col} className="px-3 py-2 text-gray-200">
                          {String(row[col] ?? '')}
                        </td>
                      ))}
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEdit(row)}
                            className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 flex items-center gap-1"
                          >
                            <Edit3 className="w-3 h-3" />
                            编辑
                          </button>
                          <button
                            onClick={() => handleDelete(row)}
                            className="px-2 py-1 rounded bg-red-500/20 text-red-200 hover:bg-red-500/30 flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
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
          </>
          )}
        </section>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-[#0f172a] border border-white/10 rounded-2xl w-full max-w-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">{editingRow ? '编辑' : '新增'}{active.label}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4 max-h-[60vh] overflow-auto pr-2">
              {active.key === 'students' && (
                <div className="md:col-span-2 rounded-xl border border-cyan-300/20 bg-cyan-300/10 px-4 py-3 text-sm text-cyan-50">
                  <strong>考试登录账号：</strong>
                  学生使用本页录入的“学生 ID”和固定密码
                  <code className="mx-1 rounded bg-slate-950/60 px-2 py-1 font-mono text-cyan-200">ab123456</code>
                  登录。固定密码不可修改。
                </div>
              )}
              {active.fields.map((field) => (
                <div key={field.key} className={field.type === 'textarea' || field.type === 'json' || field.type === 'image' ? 'md:col-span-2' : ''}>
                  <label className="block text-sm text-gray-300 mb-2">
                    {field.label}{field.required ? ' *' : ''}
                  </label>
                  {field.type === 'textarea' || field.type === 'json' ? (
                    <textarea
                      value={formValues[field.key]}
                      onChange={(e) => setFormValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                      rows={field.type === 'json' ? 6 : 3}
                      className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm"
                    />
                  ) : field.type === 'select' ? (
                    <select
                      value={formValues[field.key]}
                      onChange={(e) => setFormValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                      className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm"
                    >
                      <option value="">请选择</option>
                      {field.options?.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : field.type === 'checkbox' ? (
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(formValues[field.key])}
                        onChange={(e) => setFormValues((prev) => ({ ...prev, [field.key]: e.target.checked }))}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-300">启用</span>
                    </label>
                  ) : field.type === 'image' ? (
                    <ImageField
                      value={formValues[field.key]}
                      pendingFile={imageFiles[field.key]}
                      uploading={Boolean(imageUploading[field.key])}
                      onPick={(file) => setImageFiles((prev) => ({ ...prev, [field.key]: file }))}
                      onClear={() => {
                        setImageFiles((prev) => {
                          const next = { ...prev };
                          delete next[field.key];
                          return next;
                        });
                        setFormValues((prev) => ({ ...prev, [field.key]: '' }));
                      }}
                    />
                  ) : (
                    <input
                      type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : field.type === 'datetime' ? 'datetime-local' : 'text'}
                      value={formValues[field.key]}
                      onChange={(e) => setFormValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                      className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm"
                    />
                  )}
                </div>
              ))}
            </div>

            {error && <div className="mt-4 text-sm text-red-300">{error}</div>}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                className="px-4 py-2 rounded-lg bg-cyan-500/30 text-cyan-100 hover:bg-cyan-500/40"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;

interface ImageFieldProps {
  value?: string;
  pendingFile?: File;
  uploading?: boolean;
  onPick: (file: File) => void;
  onClear: () => void;
}

const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/jpg,image/png,image/gif,image/webp,image/bmp,image/svg+xml';

const ImageField = ({ value, pendingFile, uploading, onPick, onClear }: ImageFieldProps) => {
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!pendingFile) {
      setLocalPreview(null);
      return;
    }
    const url = URL.createObjectURL(pendingFile);
    setLocalPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [pendingFile]);

  const previewSrc = pendingFile ? localPreview : (value || null);
  const fileName = pendingFile?.name;

  return (
    <div className="flex items-start gap-4">
      <div className="w-32 h-32 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center overflow-hidden flex-shrink-0">
        {previewSrc ? (
          <img src={previewSrc} alt="头像预览" className="w-full h-full object-cover" />
        ) : (
          <ImageIcon className="w-10 h-10 text-gray-500" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/30 cursor-pointer text-sm">
          <Upload className="w-4 h-4" />
          选择图片
          <input
            type="file"
            accept={ACCEPTED_IMAGE_TYPES}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onPick(file);
              e.target.value = '';
            }}
          />
        </label>
        {fileName && (
          <p className="mt-2 text-xs text-gray-400 truncate" title={fileName}>
            待上传：{fileName}
          </p>
        )}
        {!fileName && value && (
          <p className="mt-2 text-xs text-gray-400 truncate" title={value}>
            已有：{value.split('/').pop()}
          </p>
        )}
        <p className="mt-1 text-xs text-gray-500">支持 jpg / png / gif / webp / bmp / svg，单张 ≤ 5MB</p>
        {(value || pendingFile) && (
          <button
            type="button"
            onClick={onClear}
            className="mt-2 text-xs text-red-300 hover:text-red-200"
          >
            移除
          </button>
        )}
      </div>
      {uploading && (
        <div className="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center text-sm text-white">
          <Loader2 className="w-4 h-4 animate-spin mr-2" />
          上传中...
        </div>
      )}
    </div>
  );
};
