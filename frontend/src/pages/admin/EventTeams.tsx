import { useCallback, useEffect, useState } from 'react';
import { App as AntApp, Drawer, Pagination } from 'antd';
import { Download, RefreshCw, Search } from 'lucide-react';

import {
  adminApproveTeam,
  adminGetEventTeam,
  adminListEventTeams,
  adminRejectTeam,
  adminResetTeamCode,
  adminExportUrl,
} from '../../services/eventApi';

const STATUS_OPTIONS = [
  { value: '', label: '全部状态' },
  { value: 'DRAFT', label: '草稿' },
  { value: 'SUBMITTED', label: '待审核' },
  { value: 'APPROVED', label: '审核通过' },
  { value: 'REJECTED', label: '已驳回' },
];

const STATUS_LABELS: Record<string, string> = {
  DRAFT: '草稿', SUBMITTED: '待审核', APPROVED: '审核通过', REJECTED: '已驳回',
};

/**
 * 后台：参赛单位管理（检索 / 详情 / 审核 / 重置 ID / 导出）。
 */
const EventTeams = () => {
  const { message, modal } = AntApp.useApp();
  const [rows, setRows] = useState<any[]>([]);
  const [meta, setMeta] = useState({ page: 1, pageSize: 20, total: 0 });
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState({ eventId: '', status: '', keyword: '' });
  const [applied, setApplied] = useState({ eventId: '', status: '', keyword: '' });
  const [detail, setDetail] = useState<any>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const load = useCallback(async (page = 1, pageSize = 20) => {
    setLoading(true);
    try {
      const result = await adminListEventTeams({
        ...applied,
        eventId: applied.eventId || undefined,
        status: applied.status || undefined,
        page,
        pageSize,
      });
      setRows(result.data ?? []);
      setMeta({ page: result.meta?.page ?? page, pageSize: result.meta?.limit ?? pageSize, total: result.meta?.total ?? 0 });
    } catch (err: any) {
      message.error(err?.message || '加载失败');
    } finally {
      setLoading(false);
    }
  }, [applied, message]);

  useEffect(() => {
    load(1, meta.pageSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applied]);

  const openDetail = async (id: number) => {
    try {
      setDetail(await adminGetEventTeam(id));
      setDetailOpen(true);
    } catch (err: any) {
      message.error(err?.message || '加载详情失败');
    }
  };

  const handleApprove = (row: any) => {
    modal.confirm({
      title: `审核通过「${row.fullName}」？`,
      content: '通过后该单位学员信息将锁定，领队仅可补传附件。',
      okText: '通过',
      onOk: async () => {
        try {
          await adminApproveTeam(row.id);
          message.success('已审核通过');
          load(meta.page, meta.pageSize);
        } catch (err: any) {
          message.error(err?.message || '操作失败');
        }
      },
    });
  };

  const handleReject = (row: any) => {
    let note = '';
    modal.confirm({
      title: `驳回「${row.fullName}」的报名`,
      content: (
        <div>
          <p className="text-sm text-gray-400 mb-2">驳回备注（领队可见，必填）：</p>
          <textarea
            rows={3}
            maxLength={500}
            onChange={(e) => { note = e.target.value; }}
            className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm"
            placeholder="例如：张三身份证号位数错误，请补正"
          />
        </div>
      ),
      okText: '驳回',
      okButtonProps: { danger: true },
      onOk: async () => {
        if (!note.trim()) {
          message.warning('驳回备注不能为空');
          return Promise.reject();
        }
        try {
          await adminRejectTeam(row.id, note.trim());
          message.success('已驳回');
          load(meta.page, meta.pageSize);
        } catch (err: any) {
          message.error(err?.message || '操作失败');
          throw err;
        }
      },
    });
  };

  const handleResetCode = (row: any) => {
    let newCode = '';
    modal.confirm({
      title: `重置「${row.fullName}」的参赛单位 ID`,
      content: (
        <div>
          <p className="text-sm text-gray-400 mb-2">当前 ID：<span className="font-mono text-cyan-300">{row.teamCode}</span>。输入新 ID（6 位数字，留空自动生成）：</p>
          <input
            maxLength={6}
            onChange={(e) => { newCode = e.target.value.replace(/\D/g, ''); }}
            className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm font-mono"
            placeholder="例如：123456"
          />
        </div>
      ),
      okText: '重置',
      onOk: async () => {
        try {
          const result = await adminResetTeamCode(row.id, newCode || undefined);
          message.success(`已重置，新 ID：${result.teamCode}`);
          load(meta.page, meta.pageSize);
        } catch (err: any) {
          message.error(err?.message || '重置失败');
          throw err;
        }
      },
    });
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const url = adminExportUrl({
        eventId: applied.eventId || undefined,
        status: applied.status || undefined,
      });
      const { default: apiModule } = await import('../../services/eventApi');
      const res = await (apiModule as any).api.get(url.replace(/^.*\/api\/v1/, ''), { responseType: 'json' });
      // ≤500 行时后端直接回 xlsx 二进制；>500 行回 JSON 任务
      if (res.data?.data?.mode === 'async') {
        const jobId = res.data.data.jobId;
        message.info('数据量较大，已创建异步导出任务，正在生成…');
        const timer = setInterval(async () => {
          try {
            const result = await (await import('../../services/eventApi')).adminPollExport(jobId);
            if (result.status === 'DONE') {
              clearInterval(timer);
              setExporting(false);
              window.open(result.url, '_blank');
              message.success(`导出完成（${result.rowCount} 行）`);
            } else if (result.status === 'FAILED') {
              clearInterval(timer);
              setExporting(false);
              message.error(`导出失败：${result.error}`);
            }
          } catch {
            clearInterval(timer);
            setExporting(false);
          }
        }, 2000);
        return;
      }
      setExporting(false);
    } catch (err: any) {
      setExporting(false);
      // 二进制响应会被 axios 以 blob 处理异常——直接用窗口打开下载
      window.open(
        adminExportUrl({ eventId: applied.eventId || undefined, status: applied.status || undefined }),
        '_blank'
      );
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-lg font-semibold">参赛单位（{meta.total}）</h2>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={filter.keyword}
            onChange={(e) => setFilter((p) => ({ ...p, keyword: e.target.value }))}
            onKeyDown={(e) => e.key === 'Enter' && setApplied(filter)}
            placeholder="搜索单位 ID / 名称 / 学员 / 教官"
            className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm w-64"
          />
          <input
            value={filter.eventId}
            onChange={(e) => setFilter((p) => ({ ...p, eventId: e.target.value.replace(/\D/g, '') }))}
            placeholder="赛事 ID"
            className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm w-24"
          />
          <select
            value={filter.status}
            onChange={(e) => setFilter((p) => ({ ...p, status: e.target.value }))}
            className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <button
            onClick={() => setApplied(filter)}
            className="px-3 py-2 rounded-lg bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500/30 text-sm flex items-center gap-1.5"
          >
            <Search className="w-4 h-4" /> 搜索
          </button>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="px-3 py-2 rounded-lg bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30 text-sm flex items-center gap-1.5 disabled:opacity-60"
          >
            <Download className="w-4 h-4" /> {exporting ? '导出中…' : '导出 Excel'}
          </button>
          <button onClick={() => load(meta.page, meta.pageSize)} className="p-2 rounded-lg bg-white/10 hover:bg-white/20" title="刷新">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="overflow-auto border border-white/10 rounded-xl">
        <table className="min-w-full text-sm">
          <thead className="bg-white/5">
            <tr>
              {['单位 ID', '单位全称', '领队', '手机号', '学员数', '状态', '提交时间', '操作'].map((th) => (
                <th key={th} className="px-3 py-2 text-left font-medium text-gray-300 whitespace-nowrap">{th}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="px-3 py-6 text-center text-gray-400">加载中…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={8} className="px-3 py-6 text-center text-gray-400">暂无数据</td></tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="border-t border-white/10 hover:bg-white/5">
                  <td className="px-3 py-2 font-mono text-cyan-300">{row.teamCode}</td>
                  <td className="px-3 py-2 font-medium">{row.fullName}</td>
                  <td className="px-3 py-2">{row.leaderName}</td>
                  <td className="px-3 py-2 text-gray-400 font-mono">{row.leaderPhone}</td>
                  <td className="px-3 py-2">{row._count?.members ?? 0}</td>
                  <td className="px-3 py-2">{STATUS_LABELS[row.status] ?? row.status}</td>
                  <td className="px-3 py-2 text-gray-400 whitespace-nowrap">
                    {row.submittedAt ? new Date(row.submittedAt).toLocaleString() : '—'}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button onClick={() => openDetail(row.id)} className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-xs">
                        详情
                      </button>
                      {row.status === 'SUBMITTED' && (
                        <>
                          <button onClick={() => handleApprove(row)} className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30 text-xs">
                            通过
                          </button>
                          <button onClick={() => handleReject(row)} className="px-2 py-1 rounded bg-red-500/20 text-red-200 hover:bg-red-500/30 text-xs">
                            驳回
                          </button>
                        </>
                      )}
                      <button onClick={() => handleResetCode(row)} className="px-2 py-1 rounded bg-amber-500/20 text-amber-200 hover:bg-amber-500/30 text-xs">
                        重置 ID
                      </button>
                    </div>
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

      {/* 详情抽屉 */}
      <Drawer
        title={detail ? `${detail.fullName}（ID ${detail.teamCode}）` : ''}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        width={640}
      >
        {detail && (
          <div className="space-y-6 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div><p className="text-gray-500 text-xs">状态</p><p>{STATUS_LABELS[detail.status]}</p></div>
              <div><p className="text-gray-500 text-xs">领队</p><p>{detail.leaderName} · {detail.leaderPhone}</p></div>
              <div><p className="text-gray-500 text-xs">提交时间</p><p>{detail.submittedAt ? new Date(detail.submittedAt).toLocaleString() : '—'}</p></div>
              <div><p className="text-gray-500 text-xs">审核时间</p><p>{detail.reviewedAt ? new Date(detail.reviewedAt).toLocaleString() : '—'}</p></div>
            </div>
            {detail.rejectionNote && (
              <div className="rounded-lg bg-red-500/10 border border-red-400/30 px-3 py-2 text-red-200">
                驳回备注：{detail.rejectionNote}
              </div>
            )}

            <div>
              <h4 className="font-semibold mb-2">学员（{detail.members?.length ?? 0}）— 完整身份证可见</h4>
              <div className="space-y-2">
                {(detail.members ?? []).map((member: any) => (
                  <div key={member.id} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{member.name}</span>
                      <span className="text-xs text-gray-400">{member.ageGroup?.name}</span>
                    </div>
                    <p className="text-xs text-gray-400 font-mono mt-1">身份证：{member.idNumber || '未填写'}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      科目：{member.subjects?.map((s: any) => s.name).join('、') || '无'}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">教官：{member.instructor?.name || '未绑定'} · 电话：{member.phone || '—'}</p>
                  </div>
                ))}
              </div>
            </div>

            {detail.attachments?.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">附件（{detail.attachments.length}）</h4>
                <div className="space-y-2">
                  {detail.attachments.map((att: any) => (
                    <div key={att.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                      <span className="text-xs truncate">{att.filename}</span>
                      <a
                        href={`#`}
                        onClick={async (e) => {
                          e.preventDefault();
                          const { default: apiModule } = await import('../../services/eventApi');
                          const res = await (apiModule as any).api.get(
                            `/admin/event/teams/${detail.id}/attachments/${att.id}/download`,
                            { responseType: 'blob' }
                          );
                          const url = URL.createObjectURL(res.data);
                          const link = document.createElement('a');
                          link.href = url;
                          link.download = att.filename;
                          link.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="text-xs text-cyan-300 hover:text-cyan-200 shrink-0"
                      >
                        下载
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {detail.auditLogs?.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">最近审计（{detail.auditLogs.length}）</h4>
                <ul className="space-y-1 text-xs text-gray-400 max-h-48 overflow-auto">
                  {detail.auditLogs.map((log: any) => (
                    <li key={log.id}>
                      [{new Date(log.createdAt).toLocaleString()}] {log.action} · {log.actorType} · {log.actorLabel}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default EventTeams;
