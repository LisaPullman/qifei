import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { App as AntApp } from 'antd';
import {
  ArrowLeft, CheckCircle2, Download, FileSpreadsheet, Loader2, Plus, RefreshCw, Upload,
  AlertCircle, Clock3, BadgeCheck, XCircle,
} from 'lucide-react';

import AttachmentUploader from '../components/event/AttachmentUploader';
import IdCodeHighlight from '../components/event/IdCodeHighlight';
import MemberFormDrawer, { type MemberFormValues } from '../components/event/MemberFormDrawer';
import MemberTable from '../components/event/MemberTable';
import StatusBadge from '../components/event/StatusBadge';
import { useEventDictionaries, useEventTeam } from '../hooks/useEventRegistration';
import { parseEventImportFile } from '../services/eventExcel';
import {
  addEventMember,
  batchImportMembers,
  deleteEventMember,
  importEventTemplateUrl,
  submitEventTeam,
  updateEventMember,
  updateEventTeam,
  type BatchImportResult,
} from '../services/eventApi';

/**
 * 报名编辑主页（spec 10.7）：基本信息 / 学员列表 / 附件 / 提交。
 * Apple 风格：磨砂分区卡片 + 胶囊操作 + 手机端底部悬浮提交条。
 * 乐观锁：所有写操作携带 team.version，409 时提示刷新。
 */
const EventRegistrationEdit = () => {
  const { code = '' } = useParams();
  const { message, modal } = AntApp.useApp();
  const { team, loading, error, reload } = useEventTeam(code);
  const dict = useEventDictionaries();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<any>(null);
  const [editingBasic, setEditingBasic] = useState(false);
  const [basicForm, setBasicForm] = useState({ fullName: '', shortName: '', leaderName: '', leaderPhone: '', leaderEmail: '' });
  const [submitting, setSubmitting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<BatchImportResult | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const locked = team?.status === 'SUBMITTED' || team?.status === 'APPROVED';

  useEffect(() => {
    if (team && !editingBasic) {
      setBasicForm({
        fullName: team.fullName,
        shortName: team.shortName ?? '',
        leaderName: team.leaderName,
        leaderPhone: team.leaderPhone,
        leaderEmail: team.leaderEmail ?? '',
      });
    }
  }, [team, editingBasic]);

  const requireVersion = useCallback(() => team?.version, [team]);

  const handleVersionConflict = (err: any) => {
    if (err?.status === 409 || /其他会话/.test(err?.message ?? '')) {
      modal.warning({ title: '数据已被其他会话修改', content: '请点击「刷新」获取最新数据后重试', okText: '知道了' });
    } else {
      message.error(err?.message || '操作失败');
    }
  };

  const handleSaveBasic = async () => {
    if (!team) return;
    try {
      await updateEventTeam(code, { ...basicForm, lastSeenVersion: requireVersion()! });
      message.success('基本信息已更新');
      setEditingBasic(false);
      reload();
    } catch (err: any) {
      handleVersionConflict(err);
    }
  };

  const handleMemberSubmit = async (values: MemberFormValues) => {
    if (!team) return;
    const payload: Record<string, unknown> = {
      name: values.name,
      studentNo: values.studentNo || null,
      phone: values.phone || null,
      ageGroupId: values.ageGroupId,
      instructorId: values.instructorId ?? null,
      subjects: values.subjectIds.map((id) => ({ subjectId: id })),
      lastSeenVersion: requireVersion(),
    };
    if (values.idNumber.trim()) payload.idNumber = values.idNumber.trim();
    try {
      if (editingMember) {
        await updateEventMember(code, editingMember.id, payload);
        message.success('学员信息已更新');
      } else {
        await addEventMember(code, payload as any);
        message.success('学员已添加');
      }
      reload();
    } catch (err: any) {
      handleVersionConflict(err);
      throw err;
    }
  };

  const handleDeleteMember = (member: any) => {
    modal.confirm({
      title: `确认删除学员「${member.name}」？`,
      content: '删除后需要重新添加，此操作不可撤销',
      okText: '删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: async () => {
        try {
          await deleteEventMember(code, member.id, requireVersion()!);
          message.success('已删除');
          reload();
        } catch (err: any) {
          handleVersionConflict(err);
        }
      },
    });
  };

  const handleSubmit = () => {
    if (!team) return;
    if (team.members.length === 0) return message.warning('至少添加 1 名学员后才能提交');
    modal.confirm({
      title: '确认提交报名？',
      content: '提交后学员信息将被锁定，等待管理员审核；驳回后方可修改重新提交。',
      okText: '提交报名',
      cancelText: '再检查一下',
      onOk: async () => {
        setSubmitting(true);
        try {
          await submitEventTeam(code, requireVersion()!);
          message.success('报名已提交，等待审核');
          reload();
        } catch (err: any) {
          if (err?.status === 422) {
            const errors = (err as any)?.apiError?.details?.errors ?? [];
            modal.error({
              title: '报名信息校验未通过',
              content: (
                <ul className="text-sm max-h-64 overflow-auto">
                  {errors.map((e: any, i: number) => (
                    <li key={i}>· {e.message}</li>
                  ))}
                </ul>
              ),
            });
          } else {
            handleVersionConflict(err);
          }
        } finally {
          setSubmitting(false);
        }
      },
    });
  };

  const handleImportFile = async (file: File) => {
    setImporting(true);
    setImportResult(null);
    try {
      const rows = await parseEventImportFile(file);
      const result = await batchImportMembers(code, rows);
      setImportResult(result);
      if (result.successCount > 0) message.success(`成功导入 ${result.successCount} 名学员`);
      reload();
    } catch (err: any) {
      message.error(err?.message || '导入失败');
    } finally {
      setImporting(false);
    }
  };

  if (loading && !team) {
    return (
      <div className="min-h-screen pt-24 pb-16">
        <div className="container mx-auto px-4 text-center text-white/50 py-24">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-cyan-300/70" /> 正在加载报名单…
        </div>
      </div>
    );
  }

  if (error || !team) {
    return (
      <div className="min-h-screen pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-md text-center">
          <div className="event-card p-10 event-rise">
            <AlertCircle className="w-10 h-10 text-red-300/80 mx-auto mb-4" />
            <p className="text-white/80 mb-7">{error || '参赛单位不存在或赛事已关闭'}</p>
            <Link to="/event-registration/login" className="event-btn-primary w-full">
              返回登录
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 sm:pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-5xl">
        <Link to="/competitions" className="inline-flex items-center gap-2 text-white/45 hover:text-white/80 mb-5 text-sm transition-colors">
          <ArrowLeft className="w-4 h-4" /> 返回赛事中心
        </Link>

        {/* 头部：单位 + ID + 状态 */}
        <div className="event-hero-banner mb-5 sm:mb-6 event-rise">
          <div className="relative p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6 justify-between">
              <div className="min-w-0 flex-1">
                <h1 className="event-headline text-[22px] sm:text-[28px] text-white leading-snug">{team.fullName}</h1>
                <p className="text-[13px] text-white/45 mt-1.5 truncate">{team.event?.title}</p>
                <div className="mt-4">
                  <IdCodeHighlight code={team.teamCode} />
                </div>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <StatusBadge status={team.status} />
                <button onClick={reload} className="event-btn-mini !p-2.5 !rounded-xl" title="刷新" aria-label="刷新">
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {team.status === 'REJECTED' && team.rejectionNote && (
              <div className="mt-5 flex gap-3 rounded-2xl bg-red-400/10 border border-red-400/25 px-4 py-3.5 text-sm text-red-200/95">
                <XCircle className="w-5 h-5 shrink-0 mt-px" />
                <div>
                  <strong className="block mb-0.5">驳回原因</strong>
                  {team.rejectionNote}
                  <span className="block text-xs text-red-200/60 mt-1.5">请修改信息后重新提交</span>
                </div>
              </div>
            )}
            {team.status === 'SUBMITTED' && (
              <div className="mt-5 flex gap-3 rounded-2xl bg-amber-400/10 border border-amber-400/25 px-4 py-3.5 text-sm text-amber-200/95">
                <Clock3 className="w-5 h-5 shrink-0 mt-px" />
                报名已提交，等待管理员审核。审核通过前学员信息锁定；审核通过后仍可补传附件。
              </div>
            )}
            {team.status === 'APPROVED' && (
              <div className="mt-5 flex gap-3 rounded-2xl bg-emerald-400/10 border border-emerald-400/25 px-4 py-3.5 text-sm text-emerald-200/95">
                <BadgeCheck className="w-5 h-5 shrink-0 mt-px" />
                审核已通过！学员信息已锁定，如需修改请联系管理员。附件仍可补传。
              </div>
            )}
          </div>
        </div>

        {/* 基本信息 */}
        <div className="event-card p-6 sm:p-8 mb-5 sm:mb-6 event-rise event-rise-1">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-[17px] font-semibold text-white/90 tracking-tight">基本信息</h2>
            {!locked && !editingBasic && (
              <button onClick={() => setEditingBasic(true)} className="event-btn-mini">
                编辑
              </button>
            )}
          </div>
          {editingBasic ? (
            <div className="space-y-5">
              <div>
                <label className="block text-[13px] font-medium text-white/70 mb-2.5">参赛单位完整全称</label>
                <textarea
                  value={basicForm.fullName}
                  onChange={(e) => setBasicForm((p) => ({ ...p, fullName: e.target.value }))}
                  rows={2}
                  className="event-input resize-none"
                />
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-white/70 mb-2.5">领队姓名</label>
                  <input type="text" value={basicForm.leaderName}
                    onChange={(e) => setBasicForm((p) => ({ ...p, leaderName: e.target.value }))}
                    className="event-input" />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-white/70 mb-2.5">领队手机号</label>
                  <input type="tel" value={basicForm.leaderPhone}
                    onChange={(e) => setBasicForm((p) => ({ ...p, leaderPhone: e.target.value }))}
                    className="event-input" />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-white/70 mb-2.5">邮箱</label>
                  <input type="email" value={basicForm.leaderEmail}
                    onChange={(e) => setBasicForm((p) => ({ ...p, leaderEmail: e.target.value }))}
                    className="event-input" />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <button onClick={handleSaveBasic} className="event-btn-primary !min-h-[46px] !px-8">保存</button>
                <button onClick={() => setEditingBasic(false)} className="event-btn-ghost !min-h-[46px] !px-8">取消</button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-5 text-sm">
              <div><p className="text-white/35 text-xs mb-1.5">单位全称</p><p className="text-white/90 break-words">{team.fullName}</p></div>
              <div><p className="text-white/35 text-xs mb-1.5">领队</p><p className="text-white/90">{team.leaderName}</p></div>
              <div><p className="text-white/35 text-xs mb-1.5">领队手机号</p><p className="text-white/90 font-mono">{team.leaderPhone}</p></div>
              <div><p className="text-white/35 text-xs mb-1.5">邮箱</p><p className="text-white/90 break-all">{team.leaderEmail || '—'}</p></div>
            </div>
          )}
        </div>

        {/* 学员列表 */}
        <div className="event-card p-6 sm:p-8 mb-5 sm:mb-6 event-rise event-rise-2">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="text-[17px] font-semibold text-white/90 tracking-tight">
              学员<span className="text-cyan-300/80 font-mono mx-1">{team.members.length}</span>
              <span className="text-white/30 font-normal text-sm ml-1">/ 上限 100</span>
            </h2>
            {!locked && (
              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={() => { setEditingMember(null); setDrawerOpen(true); }}
                  className="event-btn-mini !bg-cyan-400/15 !border-cyan-300/30 !text-cyan-200 hover:!bg-cyan-400/25"
                >
                  <Plus className="w-4 h-4" /> 添加学员
                </button>
                <label className={`event-btn-mini !bg-emerald-400/12 !border-emerald-300/30 !text-emerald-200 hover:!bg-emerald-400/22 ${importing ? 'cursor-wait opacity-60' : 'cursor-pointer'}`}>
                  {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  批量导入
                  <input
                    ref={importInputRef}
                    type="file"
                    accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    className="hidden"
                    disabled={importing}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (file) handleImportFile(file);
                    }}
                  />
                </label>
                <a href={importEventTemplateUrl(code)} className="event-btn-mini">
                  <Download className="w-4 h-4" /> 下载模板
                </a>
              </div>
            )}
          </div>

          {importResult && (
            <div className={`mb-5 rounded-2xl border px-4 py-3.5 text-sm flex gap-3 ${importResult.failedCount ? 'border-amber-400/25 bg-amber-400/10 text-amber-100/95' : 'border-emerald-400/25 bg-emerald-400/10 text-emerald-100/95'}`}>
              <FileSpreadsheet className="w-5 h-5 shrink-0 mt-px" />
              <div className="min-w-0">
                <p className="font-medium">导入完成：成功 {importResult.successCount} 条，失败 {importResult.failedCount} 条</p>
                {importResult.errors.length > 0 && (
                  <ul className="mt-2 max-h-32 space-y-1 overflow-auto text-xs text-amber-100/85">
                    {importResult.errors.map((item) => (
                      <li key={item.row}>第 {item.row} 行：{item.message}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          <MemberTable
            members={team.members}
            locked={locked}
            onEdit={(member) => { setEditingMember(member); setDrawerOpen(true); }}
            onDelete={handleDeleteMember}
          />
        </div>

        {/* 附件 */}
        <div className="event-card p-6 sm:p-8 mb-6 event-rise event-rise-3">
          <h2 className="text-[17px] font-semibold text-white/90 tracking-tight mb-1.5">
            附件<span className="text-cyan-300/80 font-mono mx-1">{team.attachments.length}</span>
            <span className="text-white/30 font-normal text-sm ml-1">/ 3</span>
          </h2>
          <p className="text-xs text-white/35 mb-5">非必填，可后续补传；同类型重复上传将替换旧文件</p>
          <AttachmentUploader teamCode={code} attachments={team.attachments} onChanged={reload} />
        </div>

        {/* 提交区：桌面居中 / 手机底部悬浮（event-sticky-actions） */}
        <div className="event-sticky-actions md:static md:bg-transparent md:backdrop-blur-none md:border-0 md:p-0 md:m-0 flex-col md:flex-row gap-3 md:flex md:justify-center md:items-center">
          {!locked && (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="event-btn-primary w-full md:w-auto !px-12 !text-base"
            >
              {submitting ? '提交中…' : team.status === 'REJECTED' ? '重新提交报名' : '提交报名'}
            </button>
          )}
          <p className="hidden md:block text-xs text-white/30">提交前请核对学员信息与科目 · 数据版本 v{team.version}</p>
        </div>
      </div>

      <MemberFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        teamCode={code}
        lastSeenVersion={team.version}
        dict={dict}
        editing={editingMember}
        onSubmit={handleMemberSubmit}
        onTeamMutated={reload}
      />
    </div>
  );
};

export default EventRegistrationEdit;
