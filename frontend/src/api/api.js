// Centralized Axios API client
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle expired tokens globally
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  getAllUsers: () => api.get('/auth/users'),
};

// ── Rooms ─────────────────────────────────────────────────────────────
export const roomsAPI = {
  getAll: (params) => api.get('/rooms', { params }),
  getById: (id) => api.get(`/rooms/${id}`),
  create: (data) => api.post('/rooms', data),
  update: (id, data) => api.put(`/rooms/${id}`, data),
  delete: (id) => api.delete(`/rooms/${id}`),
};

// ── Reservations ──────────────────────────────────────────────────────
export const reservationsAPI = {
  create: (data) => api.post('/reservations', data),
  getMy: () => api.get('/reservations/my'),
  getAll: (params) => api.get('/reservations', { params }),
  getById: (id) => api.get(`/reservations/${id}`),
  updateStatus: (id, status) => api.patch(`/reservations/${id}/status`, { status }),
  cancel: (id) => api.delete(`/reservations/${id}`),
};

// ── Maintenance ───────────────────────────────────────────────────────
export const maintenanceAPI = {
  getAll: () => api.get('/maintenance'),
  create: (data) => api.post('/maintenance', data),
  updateStatus: (id, status) => api.put(`/maintenance/${id}`, { status }),
};

// ── Payments ──────────────────────────────────────────────────────────
export const paymentsAPI = {
  getAll: () => api.get('/payments'),
  process: (resId, data) => api.post(`/payments/${resId}`, data),
};

// ── Reports ───────────────────────────────────────────────────────────
export const reportsAPI = {
  getDashboard: () => api.get('/reports/dashboard'),
  getBookingsSummary: () => api.get('/reports/bookings-summary'),
  getRoomOccupancy: () => api.get('/reports/room-occupancy'),
  getRecentActivity: () => api.get('/reports/recent-activity'),
};

// ── Upload ────────────────────────────────────────────────────────────
export const uploadAPI = {
  uploadImage: (formData) => api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

export default api;
