import { useCallback, useEffect, useState } from 'react';
import { App as AntApp } from 'antd';

import { adminListEventCompetitions } from '../../services/eventApi';

/**
 * 后台：赛事配置（/admin/event/competitions）。
 * 列表 + 创建表单（自动初始化 12 组别 + 12 科目）+ 状态流转。
 */
const STATUS_OPTIONS = [
  { value: 'DRAFT', label: '草稿' },
  { value: 'OPEN', label: '报名中' },
  { value: 'CLOSED', label: '已关闭' },
  { value: 'ARCHIVED', label: '已归档' },
];

const STATUS_LABELS: Record<string, string> = Object.fromEntries(STATUS_OPTIONS.map((o) => [o.value, o.label]));

const EventCompetitions = () => {
  const { message } = AntApp.useApp();
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    year: new Date().getFullYear() + 1,
    description: '',
    startDate: '',
    endDate: '',
    eventDate: '',
    location: '',
    status: 'OPEN',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setList(await adminListEventCompetitions());
    } catch (err: any) {
      message.error(err?.message || '加载失败');
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async () => {
    if (!form.title.trim()) return message.warning('请输入赛事名称');
    if (!form.startDate || !form.endDate || !form.eventDate) return message.warning('请填写完整时间');
    if (!form.location.trim()) return message.warning('请输入举办地点');
    setCreating(true);
    try {
      const { default: apiModule } = await import('../../services/eventApi');
      const api = (apiModule as any);
      await api.api.post('/admin/event/competitions', {
        title: form.title.trim(),
        year: Number(form.year),
        description: form.description.trim() || null,
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(form.endDate).toISOString(),
        eventDate: new Date(form.eventDate).toISOString(),
        location: form.location.trim(),
        status: form.status,
      });
      message.success('赛事已创建（已自动初始化 12 组别 + 12 科目）');
      setShowForm(false);
      load();
    } catch (err: any) {
      message.error(err?.message || '创建失败');
    } finally {
      setCreating(false);
    }
  };

  const changeStatus = async (id: number, status: string) => {
    try {
      const { default: apiModule } = await import('../../services/eventApi');
      const api = (apiModule as any);
      await api.api.patch(`/admin/event/competitions/${id}`, { status });
      message.success(`状态已更新为「${STATUS_LABELS[status]}」`);
      load();
    } catch (err: any) {
      message.error(err?.message || '更新失败');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold">赛事配置</h2>
          <p className="text-xs text-gray-500 mt-1">创建后自动初始化 12 个组别 + 12 个科目字典</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="px-3 py-2 text-sm rounded-lg bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500/30"
        >
          {showForm ? '收起表单' : '新增赛事'}
        </button>
      </div>

      {showForm && (
        <div className="mb-6 rounded-xl border border-white/10 bg-slate-950/40 p-4 space-y-3">
          <div className="grid md:grid-cols-2 gap-3">
            <input
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="赛事名称 *"
              className="rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-sm"
            />
            <input
              type="number"
              value={form.year}
              onChange={(e) => setForm((p) => ({ ...p, year: Number(e.target.value) }))}
              placeholder="年份"
              className="rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-sm"
            />
            <input
              type="datetime-local"
              value={form.startDate}
              onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
              placeholder="报名开始"
              className="rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-sm"
            />
            <input
              type="datetime-local"
              value={form.endDate}
              onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
              placeholder="报名截止"
              className="rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-sm"
            />
            <input
              type="datetime-local"
              value={form.eventDate}
              onChange={(e) => setForm((p) => ({ ...p, eventDate: e.target.value }))}
              placeholder="比赛日"
              className="rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-sm"
            />
            <input
              value={form.location}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              placeholder="举办地点 *"
              className="rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-sm"
            />
            <select
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              className="rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-sm"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <input
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="赛事描述（选填）"
              className="rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-sm md:col-span-1"
            />
          </div>
          <button
            onClick={handleCreate}
            disabled={creating}
            className="px-4 py-2 rounded-lg bg-cyan-500/30 text-cyan-100 hover:bg-cyan-500/40 text-sm disabled:opacity-60"
          >
            {creating ? '创建中…' : '创建赛事'}
          </button>
        </div>
      )}

      <div className="overflow-auto border border-white/10 rounded-xl">
        <table className="min-w-full text-sm">
          <thead className="bg-white/5">
            <tr>
              {['ID', '赛事名称', '年份', '报名时间', '比赛日', '地点', '状态', '组别/科目', '参赛单位'].map((th) => (
                <th key={th} className="px-3 py-2 text-left font-medium text-gray-300 whitespace-nowrap">{th}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} className="px-3 py-6 text-center text-gray-400">加载中…</td></tr>
            ) : list.length === 0 ? (
              <tr><td colSpan={9} className="px-3 py-6 text-center text-gray-400">暂无赛事</td></tr>
            ) : (
              list.map((competition) => (
                <tr key={competition.id} className="border-t border-white/10">
                  <td className="px-3 py-2 text-gray-500">{competition.id}</td>
                  <td className="px-3 py-2 font-medium">{competition.title}</td>
                  <td className="px-3 py-2">{competition.year}</td>
                  <td className="px-3 py-2 text-gray-400 whitespace-nowrap">
                    {new Date(competition.startDate).toLocaleDateString()} ~ {new Date(competition.endDate).toLocaleDateString()}
                  </td>
                  <td className="px-3 py-2 text-gray-400 whitespace-nowrap">{new Date(competition.eventDate).toLocaleDateString()}</td>
                  <td className="px-3 py-2">{competition.location}</td>
                  <td className="px-3 py-2">
                    <select
                      value={competition.status}
                      onChange={(e) => changeStatus(competition.id, e.target.value)}
                      className="rounded bg-white/5 border border-white/10 px-2 py-1 text-xs"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2 text-gray-400">
                    {competition.ageGroups?.length ?? 0} / {competition.subjects?.length ?? 0}
                  </td>
                  <td className="px-3 py-2 text-gray-400">{competition._count?.teams ?? 0}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EventCompetitions;
