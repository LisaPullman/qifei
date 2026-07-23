import { api } from './api';

export interface UploadedFile {
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

/**
 * 上传学员头像（multipart/form-data）。
 * 后端落盘到容器内 uploads/student-photos/，返回可访问的 /uploads/student-photos/xxx 路径。
 */
export const uploadStudentPhoto = async (file: File): Promise<UploadedFile> => {
  const formData = new FormData();
  formData.append('photo', file);

  const res = await api.post<ApiResponse<UploadedFile>>('/upload/student-photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  });

  return res.data.data;
};

export const deleteStudentPhoto = async (url: string): Promise<void> => {
  await api.delete<ApiResponse<unknown>>('/upload/student-photo', { data: { url } });
};
