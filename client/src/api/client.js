import axios from 'axios';
import { API_BASE_URL } from '../utils/constants.js';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Set session ID header for guest cart
let sessionId = localStorage.getItem('form_guest_session_id');
if (!sessionId) {
  sessionId = 'sess_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
  localStorage.setItem('form_guest_session_id', sessionId);
}
api.defaults.headers.common['x-session-id'] = sessionId;

// Attach Bearer token if stored in localStorage (backup for cookie)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('form_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

// Response interceptor for consistent error extraction
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

export default api;
