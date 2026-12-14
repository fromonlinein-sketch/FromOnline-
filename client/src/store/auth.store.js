import { create } from 'zustand';
import { authApi } from '../api/auth.api.js';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('form_token') || null,
  isAuthenticated: !!localStorage.getItem('form_token'),
  isAdmin: false,
  isLoading: true,

  initAuth: async () => {
    try {
      const res = await authApi.getCurrentUser();
      if (res?.data?.user) {
        set({
          user: res.data.user,
          isAuthenticated: true,
          isAdmin: res.data.user.role === 'admin',
          isLoading: false,
        });
      } else {
        set({ user: null, isAuthenticated: false, isAdmin: false, isLoading: false });
      }
    } catch {
      localStorage.removeItem('form_token');
      set({ user: null, token: null, isAuthenticated: false, isAdmin: false, isLoading: false });
    }
  },

  setAuthData: (user, token) => {
    if (token) localStorage.setItem('form_token', token);
    set({
      user,
      token,
      isAuthenticated: true,
      isAdmin: user.role === 'admin',
      isLoading: false,
    });
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch (e) {
      console.warn('Logout api failed', e);
    }
    localStorage.removeItem('form_token');
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isAdmin: false,
      isLoading: false,
    });
  },

  updateUser: (updated) => {
    set((state) => ({ user: { ...state.user, ...updated } }));
  },
}));
