// ============================================================
// Barrier Vehicle — Axios API Instance
// Base URL: http://192.168.95.95:1111
// Token saqlash kaliti: bv_accessToken (localStorage)
// ============================================================
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://192.168.95.95:1111';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: false,
});

// Request interceptor — har bir so'rovga Bearer token qo'shadi
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('bv_accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — 401 bo'lsa logout (auth endpoint bundan mustasno)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthEndpoint = error.config?.url?.includes('auth-payload');
    if (error.response?.status === 401 && !isAuthEndpoint) {
      console.warn('[API] 401 — Token muddati tugagan yoki noto\'g\'ri');
      localStorage.removeItem('bv_accessToken');
      localStorage.removeItem('bv_user');
      localStorage.removeItem('bv_roles');
      localStorage.removeItem('bv_permissions');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
