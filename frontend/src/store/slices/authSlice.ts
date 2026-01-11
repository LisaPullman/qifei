import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { api } from '../../services/api';

const TOKEN_KEY = 'token';
const REFRESH_TOKEN_KEY = 'refreshToken';

const storage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  removeToken: () => localStorage.removeItem(TOKEN_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_TOKEN_KEY),
  setRefreshToken: (token: string) => localStorage.setItem(REFRESH_TOKEN_KEY, token),
  removeRefreshToken: () => localStorage.removeItem(REFRESH_TOKEN_KEY),
  clearAuth: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
};

export type User = {
  id: number;
  phone: string;
  email?: string | null;
  name: string;
  role: string;
};

type AuthState = {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  status: 'idle' | 'loading' | 'error';
  error?: string;
};

const initialState: AuthState = {
  user: null,
  token: storage.getToken(),
  refreshToken: storage.getRefreshToken(),
  isAuthenticated: !!storage.getToken(),
  status: 'idle'
};

export const sendCode = createAsyncThunk('auth/sendCode', async (phone: string) => {
  const response = await api.post('/auth/send-code', { phone });
  return response.data as { phone: string; message: string; expiresIn: number };
});

export const register = createAsyncThunk(
  'auth/register',
  async (payload: { phone: string; password: string; name: string; code: string; email?: string }) => {
    const response = await api.post('/auth/register', payload);
    return response.data as { user: User; token: string; refreshToken: string };
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async (payload: { identifier: string; password: string }) => {
    const response = await api.post('/auth/login', payload);
    return response.data as { user: User; token: string; refreshToken: string };
  }
);

export const fetchProfile = createAsyncThunk('auth/profile', async () => {
  const response = await api.get('/auth/profile');
  return response.data as User;
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuth: (state, action) => {
      state.token = action.payload.token;
      state.refreshToken = action.payload.refreshToken;
      state.isAuthenticated = !!action.payload.token;
      if (action.payload.user) {
        state.user = action.payload.user;
      }
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.status = 'idle';
      state.error = undefined;
      storage.clearAuth();
    },
    clearError: (state) => {
      state.error = undefined;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.pending, (state) => {
        state.status = 'loading';
        state.error = undefined;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.status = 'idle';
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.refreshToken = action.payload.refreshToken;
        state.isAuthenticated = true;
        storage.setToken(action.payload.token);
        storage.setRefreshToken(action.payload.refreshToken);
      })
      .addCase(register.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.error.message;
      })
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = undefined;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'idle';
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.refreshToken = action.payload.refreshToken;
        state.isAuthenticated = true;
        storage.setToken(action.payload.token);
        storage.setRefreshToken(action.payload.refreshToken);
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.error.message;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(fetchProfile.rejected, (state) => {
        state.token = null;
        state.refreshToken = null;
        state.isAuthenticated = false;
        storage.clearAuth();
      });
  }
});

export const { setAuth, logout, clearError } = authSlice.actions;

export default authSlice.reducer;
