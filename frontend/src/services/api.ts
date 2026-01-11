import axios, { AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';

import type { RootState } from '../store';
import { setAuth, logout } from '../store/slices/authSlice';
import { logger } from '../utils/logger';

let storeRef: { getState: () => RootState; dispatch: (action: any) => void } | null = null;

export const setApiStore = (store: typeof storeRef) => {
  storeRef = store;
};

export interface ApiError {
  message: string;
  status?: number;
  details?: unknown;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: ApiError;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

// Enhanced axios instance with better defaults
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1',
  timeout: 30000, // 30 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor with better typing
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = storeRef?.getState().auth.token || localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Add request ID for tracing
  if (config.headers) {
    config.headers['X-Request-ID'] = crypto.randomUUID?.() || Math.random().toString(36).substring(7);
  }
  return config;
});

// Track pending refresh requests to prevent duplicates
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Response interceptor with improved token refresh
api.interceptors.response.use(
  (response) => {
    // Handle standardized API response format
    const data = response.data as ApiResponse;
    if (data.success === false) {
      throw new Error(data.error?.message || 'Request failed');
    }
    return response;
  },
  async (error: AxiosError<ApiResponse>) => {
    if (!storeRef) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    const status = error.response?.status;

    // Handle 401 - token refresh with queue management
    if (status === 401 && originalRequest && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = storeRef.getState().auth.refreshToken || localStorage.getItem('refreshToken');
      if (!refreshToken) {
        processQueue(error, null);
        storeRef.dispatch(logout());
        isRefreshing = false;
        return Promise.reject(error);
      }

      try {
        const response = await api.post('/auth/refresh-token', { refreshToken });
        const { token, refreshToken: newRefresh } = response.data as {
          token: string;
          refreshToken: string;
        };
        storeRef.dispatch(setAuth({ token, refreshToken: newRefresh }));
        processQueue(null, token);
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${token}`;
        }
        isRefreshing = false;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        storeRef.dispatch(logout());
        isRefreshing = false;
        return Promise.reject(refreshError);
      }
    }

    // Extract error message from standardized response
    if (error.response?.data?.error) {
      const apiError = error.response.data.error;
      const enhancedError = new Error(apiError.message) as AxiosError & { apiError: ApiError; status?: number };
      enhancedError.apiError = apiError;
      enhancedError.status = status;
      return Promise.reject(enhancedError);
    }

    return Promise.reject(error);
  }
);

// Enhanced error message extraction
export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    if ('apiError' in error && error.apiError) {
      return error.apiError.message;
    }
    if (error.response?.data?.error?.message) {
      return error.response.data.error.message;
    }
    if (error.message) {
      return error.message;
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

// Type guard for API errors
export const isApiError = (error: unknown): error is AxiosError & { apiError: ApiError } => {
  return axios.isAxiosError(error) && 'apiError' in error;
};

// Error handler with optional logging
export const handleApiError = (error: unknown, context?: string): void => {
  const message = getErrorMessage(error);
  const status = axios.isAxiosError(error) ? error.status : undefined;
  logger.error(`API Error${context ? ` in ${context}` : ''}:`, message, status ? `(Status: ${status})` : '');
};

// Retry utility for failed requests
export const retryRequest = async <T>(
  requestFn: () => Promise<T>,
  maxRetries = 3,
  delay = 1000
): Promise<T> => {
  let lastError: unknown;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await requestFn();
    } catch (error) {
      lastError = error;
      if (i < maxRetries - 1) {
        await new Promise((resolve) => setTimeout(resolve, delay * Math.pow(2, i)));
      }
    }
  }
  throw lastError;
};
