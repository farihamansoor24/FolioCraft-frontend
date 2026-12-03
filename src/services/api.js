import axios from 'axios';

// In standalone frontend mode, VITE_API_URL points to the backend server (e.g., http://localhost:5000).
// In unified preview mode (same origin), defaults to '' so /api/* hits the mounted Express backend directly.
const API_BASE_URL = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace(/\/+$/, '') : '';

let memoryAccessToken = null;
let onUnauthorizedCallback = null;

export function setAccessToken(token) {
  memoryAccessToken = token || null;
}

export function getAccessToken() {
  return memoryAccessToken;
}

export function registerUnauthorizedHandler(handler) {
  onUnauthorizedCallback = handler;
}

export function resolveAssetUrl(url) {
  if (!url || typeof url !== 'string') return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('blob:')) return url;
  if (url.startsWith('/')) return `${API_BASE_URL}${url}`;
  return '';
}

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  withCredentials: true,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
  },
});

// Request interceptor: attach JWT token from memory when present
api.interceptors.request.use(
  (config) => {
    if (memoryAccessToken) {
      config.headers.Authorization = `Bearer ${memoryAccessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401 unauthorized / session expiration cleanly
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || '';
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/signup') ||
      requestUrl.includes('/auth/session') ||
      requestUrl.includes('/auth/me');

    if (status === 401 && !isAuthEndpoint && typeof onUnauthorizedCallback === 'function') {
      memoryAccessToken = null;
      onUnauthorizedCallback();
    }

    return Promise.reject(error);
  }
);

export const authAPI = {
  signup: (payload) => api.post('/auth/signup', payload),
  login: (payload) => api.post('/auth/login', payload),
  logout: () => api.post('/auth/logout'),
  session: () => api.get('/auth/session'),
  me: () => api.get('/auth/me'),
};

export const resumeAPI = {
  getAll: () => api.get('/resumes'),
  getById: (id) => api.get(`/resumes/${id}`),
  create: (formData) =>
    api.post('/resumes', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, formData) =>
    api.put(`/resumes/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  remove: (id) => api.delete(`/resumes/${id}`),
  email: (id, payload) => api.post(`/resumes/${id}/email`, payload),
};

export default api;
