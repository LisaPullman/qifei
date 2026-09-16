import { useCallback, useEffect, useState } from 'react';
import { Pagination } from 'antd';

import { adminAuditLogs } from '../../services/eventApi';

const ACTION_OPTIONS = [
  '', 'TEAM_CREATED', 'TEAM_UPDATED', 'MEMBER_CREATED', 'MEMBER_UPDATED', 'MEMBER_DELETED',
  'SUBJECT_ATTACHED', 'SUBJECT_REMOVED', 'INSTRUCTOR_CREATED', 'INSTRUCTOR_UPDATED',
  'ATTACHMENT_UPLOADED', 'ATTACHMENT_REPLACED', 'ATTACHMENT_DELETED', 'STATUS_CHANGED', 'TEAM_ID_RESET',
];

/** 后台：赛事报名全局审计日志 */
const EventAudit = () => {
  const [rows, setRows] = useState<any[]>([]);
  const [meta, setMeta] = useState({ page: 1, pageSize: 20, total: 0 });
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState({ teamId: '', action: '' });
  const [expanded, setExpanded] = useState<number | null>(null);

  const load = useCallback(async (page = 1, pageSize = 20) => {
    setLoading(true);
    try {
      const result = await adminAuditLogs({
        teamId: filter.teamId || undefined,
        action: filter.action || undefined,
        page,
        pageSize,
      });
      setRows(result.data ?? []);
      setMeta({ page: result.meta?.page ?? page, pageSize: result.meta?.limit ?? pageSize, total: result.meta?.total ?? 0 });
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load(1, meta.pageSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-lg font-semibold">审计日志（{meta.total}）</h2>
        <div className="flex items-center gap-2">
          <input
            value={filter.teamId}
            onChange={(e) => setFilter((p) => ({ ...p, teamId: e.target.value.replace(/\D/g, '') }))}
            placeholder="参赛单位数字 ID"
            className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm w-40"
          />
          <select
            value={filter.action}
            onChange={(e) => setFilter((p) => ({ ...p, action: e.target.value }))}
            className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm"
          >
            {ACTION_OPTIONS.map((action) => (
              <option key={action} value={action}>{action || '全部动作'}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-auto border border-white/10 rounded-xl">
        <table className="min-w-full text-sm">
          <thead className="bg-white/5">
            <tr>
              {['ID', '时间', '单位', '动作', '操作者', '详情'].map((th) => (
                <th key={th} className="px-3 py-2 text-left font-medium text-gray-300 whitespace-nowrap">{th}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="px-3 py-6 text-center text-gray-400">加载中…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={6} className="px-3 py-6 text-center text-gray-400">暂无日志</td></tr>
            ) : (
              rows.map((log) => (
                <tr key={log.id} className="border-t border-white/10 hover:bg-white/5">
                  <td className="px-3 py-2 text-gray-500">{log.id}</td>
                  <td className="px-3 py-2 text-gray-400 whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="px-3 py-2">
                    <span className="font-mono text-cyan-300">{log.team?.teamCode}</span>
                    <span className="text-xs text-gray-500 ml-1">{log.team?.fullName}</span>
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">{log.action}</td>
                  <td className="px-3 py-2 text-xs">
                    <span className="text-gray-400">{log.actorType}</span>
                    <span className="text-gray-500 ml-1">{log.actorLabel}</span>
                  </td>
                  <td className="px-3 py-2">
                    <button
                      onClick={() => setExpanded(expanded === log.id ? null : log.id)}
                      className="text-xs text-cyan-300 hover:text-cyan-200"
                    >
                      {expanded === log.id ? '收起' : '展开'}
                    </button>
                    {expanded === log.id && (
                      <pre className="mt-2 max-w-md max-h-40 overflow-auto text-xs text-gray-400 bg-black/30 rounded p-2">
                        {JSON.stringify(log.payload, null, 2)}
                      </pre>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex justify-end">
        <Pagination
          current={meta.page}
          pageSize={meta.pageSize}
          total={meta.total}
          showSizeChanger={false}
          onChange={(page, pageSize) => load(page, pageSize)}
        />
      </div>
    </div>
  );
};

export default EventAudit;
