import { useRef, useState } from 'react';
import { CheckCircle2, Download, FileCheck2, Loader2, Trash2, Upload } from 'lucide-react';

import type { EventAttachmentView } from '../../services/eventApi';
import { attachmentDownloadUrl } from '../../services/eventApi';
import { formatBytes } from '../../services/eventExcel';

const ATTACHMENT_SLOTS = [
  { type: 'SAFETY_COMMITMENT', label: '参赛安全承诺书', hint: '安全责任承诺文件' },
  { type: 'INSURANCE', label: '赛事保险单', hint: '保险凭证' },
  { type: 'SUMMARY', label: '报名信息汇总表', hint: '单位盖章汇总' },
] as const;

const ACCEPT = '.pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx';

interface AttachmentUploaderProps {
  teamCode: string;
  attachments: EventAttachmentView[];
  onChanged: () => void;
}

/**
 * 附件区块（spec 10.7）：三类附件槽位，同类型重复上传 = 替换。
 * 附件任何状态（含审核通过后）均可补传。
 */
const AttachmentUploader = ({ teamCode, attachments, onChanged }: AttachmentUploaderProps) => {
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [uploadingType, setUploadingType] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (type: string, file: File) => {
    setUploadingType(type);
    setError(null);
    try {
      const { uploadEventAttachment } = await import('../../services/eventApi');
      await uploadEventAttachment(teamCode, type, file);
      onChanged();
    } catch (err: any) {
      setError(err?.message || '上传失败');
    } finally {
      setUploadingType(null);
    }
  };

  const handleDelete = async (attId: number) => {
    if (!confirm('确认删除该附件？')) return;
    setError(null);
    try {
      const { deleteEventAttachment } = await import('../../services/eventApi');
      await deleteEventAttachment(teamCode, attId);
      onChanged();
    } catch (err: any) {
      setError(err?.message || '删除失败');
    }
  };

  return (
    <div className="space-y-3">
      {error && (
        <p className="rounded-2xl bg-red-400/10 border border-red-400/25 px-4 py-3 text-sm text-red-300">{error}</p>
      )}
      {ATTACHMENT_SLOTS.map((slot) => {
        const existing = attachments.find((att) => att.type === slot.type);
        const uploading = uploadingType === slot.type;
        return (
          <div
            key={slot.type}
            className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 rounded-[18px] border border-white/[0.08] bg-white/[0.035] px-4 py-4"
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <span
                className={`event-icon-bubble !w-11 !h-11 ${
                  existing ? 'text-emerald-300' : 'text-white/35'
                }`}
                style={{
                  background: existing ? 'rgba(52,211,153,0.13)' : 'rgba(255,255,255,0.05)',
                  border: existing ? '1px solid rgba(52,211,153,0.25)' : '1px solid rgba(255,255,255,0.08)',
                }}
              >
                {existing ? <CheckCircle2 className="w-5 h-5" /> : <FileCheck2 className="w-5 h-5" />}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white/90">{slot.label}</p>
                {existing ? (
                  <p className="text-xs text-white/45 mt-0.5 truncate">
                    {existing.filename} · {formatBytes(existing.sizeBytes)}
                  </p>
                ) : (
                  <p className="text-xs text-white/30 mt-0.5">{slot.hint} · PDF/JPG/PNG/DOC/XLSX ≤ 10MB</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {existing && (
                <>
                  <a
                    href={attachmentDownloadUrl(teamCode, existing.id)}
                    target="_blank"
                    rel="noreferrer"
                    className="event-btn-mini"
                  >
                    <Download className="w-3.5 h-3.5" /> 下载
                  </a>
                  <button
                    onClick={() => handleDelete(existing.id)}
                    className="event-btn-mini !bg-red-400/12 !border-red-300/25 !text-red-200 hover:!bg-red-400/22"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> 删除
                  </button>
                </>
              )}
              <label
                className={`event-btn-mini !bg-cyan-400/15 !border-cyan-300/30 !text-cyan-200 hover:!bg-cyan-400/25 w-full sm:w-auto justify-center ${
                  uploading ? 'cursor-wait opacity-60' : 'cursor-pointer'
                }`}
              >
                {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                {existing ? '替换' : '上传'}
                <input
                  ref={(el) => {
                    inputRefs.current[slot.type] = el;
                  }}
                  type="file"
                  accept={ACCEPT}
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) handleUpload(slot.type, file);
                  }}
                />
              </label>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AttachmentUploader;
