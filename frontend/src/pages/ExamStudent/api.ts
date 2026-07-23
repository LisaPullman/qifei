import axios from 'axios';

const client = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1' });
client.interceptors.request.use(config => { const token = localStorage.getItem('studentToken'); if (token) config.headers.Authorization = `Bearer ${token}`; return config; });
export const studentApi = client;
export const studentLogout = () => { localStorage.removeItem('studentToken'); localStorage.removeItem('studentRefreshToken'); };
