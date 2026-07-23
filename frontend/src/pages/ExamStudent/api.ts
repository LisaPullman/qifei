import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';

const TOKEN_KEY = 'studentToken';
const REFRESH_KEY = 'studentRefreshToken';

const client = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1' });

client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token && config.headers) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 并发刷新去重：访问令牌过期（401）时，用刷新令牌换取新令牌并重放失败请求；
// 多个请求同时 401 时只发起一次刷新，其余排队等待结果。
let isRefreshing = false;
let queue: Array<{ resolve: (token: string) => void; reject: (error: unknown) => void }> = [];

const processQueue = (error: unknown | null, token: string | null) => {
  queue.forEach((pending) => (error ? pending.reject(error) : pending.resolve(token as string)));
  queue = [];
};

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => queue.push({ resolve, reject }))
        .then((token) => {
          originalRequest.headers = { ...originalRequest.headers, Authorization: `Bearer ${token}` };
          return client(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    const refreshToken = localStorage.getItem(REFRESH_KEY);
    if (!refreshToken) {
      studentLogout();
      window.location.assign('/exam-student/login');
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    isRefreshing = true;
    try {
      const { data } = await axios.post(`${client.defaults.baseURL}/exam-student/auth/refresh`, { refreshToken });
      localStorage.setItem(TOKEN_KEY, data.token);
      if (data.refreshToken) localStorage.setItem(REFRESH_KEY, data.refreshToken);
      processQueue(null, data.token);
      originalRequest.headers = { ...originalRequest.headers, Authorization: `Bearer ${data.token}` };
      return client(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      studentLogout();
      window.location.assign('/exam-student/login');
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export const studentApi = client;
export const studentLogout = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
};
