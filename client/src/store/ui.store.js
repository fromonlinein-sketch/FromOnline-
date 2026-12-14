import { create } from 'zustand';

const DEFAULT_CURRENCY = {
  country: 'India',
  code: 'INR',
  symbol: '₹',
  rate: 1,
};

const getInitialCurrency = () => {
  try {
    const saved = localStorage.getItem('form-currency');
    if (saved) return JSON.parse(saved);
  } catch {
    // ignore storage errors
  }
  return DEFAULT_CURRENCY;
};

export const useUIStore = create((set) => ({
  isMobileMenuOpen: false,
  isSearchOpen: false,
  isShipToOpen: false,
  currency: getInitialCurrency(),
  toasts: [],

  openMobileMenu: () => set({ isMobileMenuOpen: true }),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),

  openSearch: () => set({ isSearchOpen: true }),
  closeSearch: () => set({ isSearchOpen: false }),

  openShipTo: () => set({ isShipToOpen: true }),
  closeShipTo: () => set({ isShipToOpen: false }),

  setCurrency: (currency) => {
    try {
      localStorage.setItem('form-currency', JSON.stringify(currency));
    } catch {
      // ignore storage errors
    }
    set({ currency });
  },

  addToast: ({ type = 'success', message, title, duration = 4000 }) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(4);
    set((state) => ({
      toasts: [...state.toasts, { id, type, message, title }],
    }));

    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      }, duration);
    }
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));
