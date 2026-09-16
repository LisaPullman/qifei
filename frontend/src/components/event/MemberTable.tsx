import { Edit3, Trash2, UserRound } from 'lucide-react';

import type { EventMemberView } from '../../services/eventApi';

interface MemberTableProps {
  members: EventMemberView[];
  locked: boolean;
  onEdit: (member: EventMemberView) => void;
  onDelete: (member: EventMemberView) => void;
}

/**
 * 学员列表。桌面表格 / <768px 卡片堆叠（spec 10.9）。
 */
const MemberTable = ({ members, locked, onEdit, onDelete }: MemberTableProps) => {
  if (members.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.02] py-10 text-center">
        <UserRound className="w-8 h-8 mx-auto mb-3 text-white/20" />
        <p className="text-sm text-white/45">暂无学员</p>
        {!locked && <p className="text-xs text-white/30 mt-1">点击「添加学员」或「批量导入」开始报名</p>}
      </div>
    );
  }

  return (
    <>
      {/* 桌面表格 */}
      <div className="hidden md:block overflow-auto rounded-2xl border border-white/[0.07]">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-white/[0.045] border-b border-white/[0.07]">
              {['#', '姓名', '学员ID', '身份证', '组别', '科目', '教官', '操作'].map((th) => (
                <th key={th} className="px-4 py-3 text-left text-xs font-semibold text-white/45 uppercase tracking-wider whitespace-nowrap">
                  {th}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {members.map((member, index) => (
              <tr key={member.id} className="border-b border-white/[0.05] last:border-0 hover:bg-white/[0.035] transition-colors">
                <td className="px-4 py-3.5 text-white/30 font-mono">{index + 1}</td>
                <td className="px-4 py-3.5 font-semibold text-white/95 whitespace-nowrap">{member.name}</td>
                <td className="px-4 py-3.5 text-white/45 whitespace-nowrap">{member.studentNo || '—'}</td>
                <td className="px-4 py-3.5 text-white/45 font-mono text-xs whitespace-nowrap">{member.idNumberMasked || '未填写'}</td>
                <td className="px-4 py-3.5 text-white/75 whitespace-nowrap">{member.ageGroup?.name}</td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {member.subjects.map((subject) => (
                      <span
                        key={subject.id}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                          subject.category === 'CULTURAL'
                            ? 'bg-purple-400/12 text-purple-200/90 border-purple-300/20'
                            : 'bg-cyan-400/12 text-cyan-200/90 border-cyan-300/20'
                        }`}
                      >
                        {subject.name}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3.5 text-white/75 whitespace-nowrap">{member.instructor?.name || <span className="text-white/30">未绑定</span>}</td>
                <td className="px-4 py-3.5">
                  {!locked && (
                    <div className="flex items-center gap-2">
                      <button onClick={() => onEdit(member)} className="event-btn-mini !px-3">
                        <Edit3 className="w-3.5 h-3.5" /> 改
                      </button>
                      <button onClick={() => onDelete(member)} className="event-btn-mini !bg-red-400/12 !border-red-300/25 !text-red-200 hover:!bg-red-400/22 !px-3">
                        <Trash2 className="w-3.5 h-3.5" /> 删
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 移动端卡片 */}
      <div className="md:hidden space-y-3">
        {members.map((member, index) => (
          <div key={member.id} className="rounded-[18px] border border-white/[0.08] bg-white/[0.04] p-4">
            <div className="flex items-start justify-between gap-3 mb-2.5">
              <div className="min-w-0">
                <p className="font-semibold text-white/95">
                  <span className="text-white/30 font-mono text-xs mr-1.5">{index + 1}</span>
                  {member.name}
                </p>
                <p className="text-xs text-white/40 mt-1 font-mono">{member.idNumberMasked || '身份证未填写'}</p>
              </div>
              {!locked && (
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => onEdit(member)} className="event-btn-mini !px-2.5 !py-1.5" aria-label="编辑学员">
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => onDelete(member)} className="event-btn-mini !bg-red-400/12 !border-red-300/25 !text-red-200 !px-2.5 !py-1.5" aria-label="删除学员">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-white/55 mb-2.5">
              <span>{member.ageGroup?.name}</span>
              <span>教官 {member.instructor?.name || '未绑定'}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {member.subjects.map((subject) => (
                <span
                  key={subject.id}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                    subject.category === 'CULTURAL'
                      ? 'bg-purple-400/12 text-purple-200/90 border-purple-300/20'
                      : 'bg-cyan-400/12 text-cyan-200/90 border-cyan-300/20'
                  }`}
                >
                  {subject.name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default MemberTable;
