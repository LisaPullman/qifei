import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { useMutation, useQuery } from '@tanstack/react-query';

import { api } from '../services/api';
import { setAuth, logout, clearError } from '../store/slices/authSlice';
import type { User } from '../store/slices/authSlice';

interface SendCodeResponse {
  phone: string;
  message: string;
  expiresIn: number;
}

interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

interface LoginCredentials {
  identifier: string;
  password: string;
}

interface RegisterCredentials {
  phone: string;
  password: string;
  name: string;
  code: string;
  email?: string;
}

export const useAuth = () => {
  const dispatch = useDispatch();

  const { mutateAsync: sendCode, isPending: isSendingCode } = useMutation({
    mutationFn: async (phone: string) => {
      const response = await api.post<{ phone: string }>('/auth/send-code', { phone });
      return response.data as SendCodeResponse;
    },
  });

  const { mutateAsync: login, isPending: isLoggingIn } = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const response = await api.post<AuthResponse>('/auth/login', credentials);
      return response.data;
    },
    onSuccess: (data) => {
      dispatch(setAuth({ token: data.token, refreshToken: data.refreshToken, user: data.user }));
    },
  });

  const { mutateAsync: register, isPending: isRegistering } = useMutation({
    mutationFn: async (credentials: RegisterCredentials) => {
      const response = await api.post<AuthResponse>('/auth/register', credentials);
      return response.data;
    },
    onSuccess: (data) => {
      dispatch(setAuth({ token: data.token, refreshToken: data.refreshToken, user: data.user }));
    },
  });

  const handleLogout = useCallback(() => {
    dispatch(logout());
  }, [dispatch]);

  const clearAuthError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    sendCode,
    login,
    register,
    logout: handleLogout,
    clearError: clearAuthError,
    isSendingCode,
    isLoggingIn,
    isRegistering,
    isLoading: isSendingCode || isLoggingIn || isRegistering,
  };
};

export const useProfile = () => {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const response = await api.get<User>('/auth/profile');
      return response.data;
    },
    retry: false,
  });
};
