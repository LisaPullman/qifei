import type { TeamStatus } from '../../services/eventApi';

/** 参赛单位状态徽章 — Apple segmented-control 质感（发光圆点 + 磨砂胶囊） */
const STATUS_CONFIG: Record<TeamStatus, { label: string; className: string }> = {
  DRAFT: { label: '草稿', className: 'bg-slate-400/12 text-slate-300 border-slate-300/20' },
  SUBMITTED: { label: '待审核', className: 'bg-amber-400/12 text-amber-300 border-amber-400/25' },
  APPROVED: { label: '审核通过', className: 'bg-emerald-400/12 text-emerald-300 border-emerald-400/25' },
  REJECTED: { label: '已驳回', className: 'bg-red-400/12 text-red-300 border-red-400/25' },
};

const StatusBadge = ({ status }: { status: TeamStatus }) => {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.DRAFT;
  return (
    <span className={`event-chip ${config.className}`}>
      <span className="event-chip-dot" />
      {config.label}
    </span>
  );
};

export default StatusBadge;
