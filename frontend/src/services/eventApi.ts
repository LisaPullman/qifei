/**
 * 赛事报名模块 API 客户端。
 * 前台（领队）走 /event-registration/*，凭 6 位参赛单位 ID 操作；
 * 后台管理走 /admin/event/*，复用全局 JWT（api 实例自动附带 Authorization）。
 */
import { api } from './api';

// ---------------------------------------------------------------------------
// 类型
// ---------------------------------------------------------------------------

export interface EventMeta {
  id: number;
  title: string;
  year: number;
  startDate: string;
  endDate: string;
  eventDate: string;
  location: string;
  status: 'DRAFT' | 'OPEN' | 'CLOSED' | 'ARCHIVED';
}

export interface EventAgeGroup {
  id: number;
  code: string;
  name: string;
  segment: 'PRIMARY' | 'JUNIOR' | 'SENIOR';
  gender: 'MALE' | 'FEMALE' | null;
}

export interface EventSubject {
  id: number;
  code: string;
  name: string;
  category: 'TECH' | 'CULTURAL';
  allowedSegments: string[];
}

export interface EventDictionaries {
  id: number;
  title: string;
  ageGroups: EventAgeGroup[];
  subjects: EventSubject[];
}

export type TeamStatus = 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';

export interface EventMemberView {
  id: number;
  name: string;
  studentNo: string | null;
  idNumberMasked: string | null;
  phone: string | null;
  ageGroup: { id: number; name: string; segment: string };
  instructor: { id: number; name: string; instructorNo: string | null } | null;
  subjects: Array<{ id: number; code: string; name: string; category: 'TECH' | 'CULTURAL' }>;
}

export interface EventInstructorView {
  id: number;
  name: string;
  instructorNo: string | null;
  idNumberMasked: string | null;
  phone: string | null;
}

export interface EventAttachmentView {
  id: number;
  type: 'SAFETY_COMMITMENT' | 'INSURANCE' | 'SUMMARY' | 'OTHER';
  filename: string;
  url: string;
  sizeBytes: number;
  mimeType: string;
  createdAt: string;
}

export interface EventTeamView {
  id: number;
  teamCode: string;
  version: number;
  fullName: string;
  shortName: string | null;
  leaderName: string;
  leaderPhone: string;
  leaderEmail: string | null;
  status: TeamStatus;
  rejectionNote: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  event: { id: number; title: string; status: string; startDate: string; endDate: string };
  members: EventMemberView[];
  instructors: EventInstructorView[];
  attachments: EventAttachmentView[];
}

export interface BatchImportResult {
  successCount: number;
  failedCount: number;
  errors: Array<{ row: number; message: string }>;
}

// ---------------------------------------------------------------------------
// 公共
// ---------------------------------------------------------------------------

export const fetchEventMeta = async (): Promise<EventMeta | null> => {
  const res = await api.get('/event-registration/event-meta');
  return (res.data as any).data?.event ?? null;
};

export const fetchDictionaries = async (): Promise<EventDictionaries | null> => {
  const res = await api.get('/event-registration/dictionaries');
  return (res.data as any).data ?? null;
};

// ---------------------------------------------------------------------------
// 领队（6 位 ID）
// ---------------------------------------------------------------------------

export const createEventTeam = async (input: {
  fullName: string;
  shortName?: string;
  leaderName: string;
  leaderPhone: string;
  leaderEmail?: string;
}): Promise<{ teamCode: string }> => {
  const res = await api.post('/event-registration/teams', input);
  return (res.data as any).data;
};

export const fetchEventTeam = async (code: string): Promise<EventTeamView> => {
  const res = await api.get(`/event-registration/teams/${code}`);
  return (res.data as any).data;
};

export const updateEventTeam = async (
  code: string,
  input: Record<string, unknown> & { lastSeenVersion: number }
): Promise<{ version: number }> => {
  const res = await api.patch(`/event-registration/teams/${code}`, input);
  return (res.data as any).data;
};

export const addEventMember = async (
  code: string,
  input: Record<string, unknown> & { lastSeenVersion: number }
) => {
  const res = await api.post(`/event-registration/teams/${code}/members`, input);
  return (res.data as any).data;
};

export const updateEventMember = async (
  code: string,
  memberId: number,
  input: Record<string, unknown> & { lastSeenVersion: number }
) => {
  const res = await api.patch(`/event-registration/teams/${code}/members/${memberId}`, input);
  return (res.data as any).data;
};

export const deleteEventMember = async (code: string, memberId: number, lastSeenVersion: number) => {
  await api.delete(`/event-registration/teams/${code}/members/${memberId}`, {
    data: { lastSeenVersion },
  });
};

export const submitEventTeam = async (code: string, lastSeenVersion: number) => {
  const res = await api.post(`/event-registration/teams/${code}/submit`, { lastSeenVersion });
  return (res.data as any).data;
};

export const addEventInstructor = async (
  code: string,
  input: Record<string, unknown> & { lastSeenVersion?: number }
) => {
  const res = await api.post(`/event-registration/teams/${code}/instructors`, input);
  return (res.data as any).data;
};

export const lookupEventInstructors = async (code: string, keyword: string) => {
  const res = await api.get(`/event-registration/teams/${code}/instructors/lookup`, {
    params: { keyword },
  });
  return (res.data as any).data as EventInstructorView[];
};

export const uploadEventAttachment = async (
  code: string,
  type: string,
  file: File
): Promise<EventAttachmentView> => {
  const form = new FormData();
  form.append('type', type);
  form.append('file', file);
  const res = await api.post(`/event-registration/teams/${code}/attachments`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return (res.data as any).data;
};

export const deleteEventAttachment = async (code: string, attId: number) => {
  await api.delete(`/event-registration/teams/${code}/attachments/${attId}`);
};

/** 鉴权后的附件下载地址（浏览器直接打开即可） */
export const attachmentDownloadUrl = (code: string, attId: number) =>
  `${api.defaults.baseURL}/event-registration/teams/${code}/attachments/${attId}/download`;

export const importEventTemplateUrl = (code: string) =>
  `${api.defaults.baseURL}/event-registration/teams/${code}/template`;

export const batchImportMembers = async (
  code: string,
  rows: Array<Record<string, string | undefined>>
): Promise<BatchImportResult> => {
  const res = await api.post(`/event-registration/teams/${code}/batch-import-members`, { rows });
  return (res.data as any).data;
};

export const resetEventTeamCode = async (teamCode: string, leaderPhone: string) => {
  const res = await api.post(`/event-registration/teams/${teamCode}/reset-code`, {
    teamCode,
    leaderPhone,
  });
  return (res.data as any).data;
};

// ---------------------------------------------------------------------------
// 后台管理（JWT）
// ---------------------------------------------------------------------------

export const adminListEventCompetitions = async () => {
  const res = await api.get('/admin/event/competitions');
  return (res.data as any).data;
};

export const adminListEventTeams = async (params: Record<string, unknown>) => {
  const res = await api.get('/admin/event/teams', { params });
  return res.data as any; // { data: items, meta }
};

export const adminGetEventTeam = async (id: number) => {
  const res = await api.get(`/admin/event/teams/${id}`);
  return (res.data as any).data;
};

export const adminApproveTeam = async (id: number) => {
  await api.post(`/admin/event/teams/${id}/approve`);
};

export const adminRejectTeam = async (id: number, note: string) => {
  await api.post(`/admin/event/teams/${id}/reject`, { note });
};

export const adminResetTeamCode = async (id: number, newCode?: string) => {
  const res = await api.post(`/admin/event/teams/${id}/reset-code`, { newCode });
  return (res.data as any).data;
};

export const adminAuditLogs = async (params: Record<string, unknown>) => {
  const res = await api.get('/admin/event/audit', { params });
  return res.data as any;
};

export const adminExportUrl = (params: Record<string, unknown>) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '') as [string, string][]
  ).toString();
  return `${api.defaults.baseURL}/admin/event/export?${query}`;
};

export const adminPollExport = async (jobId: string) => {
  const res = await api.get(`/admin/event/export/${jobId}`);
  return (res.data as any).data;
};

export const adminByGroup = async (eventId: number) => {
  const res = await api.get('/admin/event/by-group', { params: { eventId } });
  return (res.data as any).data;
};
