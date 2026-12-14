import { create } from 'zustand';
import { wishlistApi } from '../api/wishlist.api.js';

export const useWishlistStore = create((set, get) => ({
  items: [],
  isLoading: false,

  fetchWishlist: async () => {
    try {
      set({ isLoading: true });
      const res = await wishlistApi.getWishlist();
      if (res?.data) {
        set({ items: res.data });
      }
    } catch {
      // Guest or unauthenticated
    } finally {
      set({ isLoading: false });
    }
  },

  toggleWishlist: async (productId) => {
    try {
      const res = await wishlistApi.toggleItem(productId);
      if (res?.data) {
        set({ items: res.data });
      }
      return res;
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  isWishlisted: (productId) => {
    const items = get().items || [];
    return items.some((p) => (p._id || p) === productId);
  },
}));
