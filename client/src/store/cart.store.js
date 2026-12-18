import { create } from 'zustand';
import { cartApi } from '../api/cart.api.js';

export const useCartStore = create((set, get) => ({
  cart: { items: [] },
  isCartDrawerOpen: false,
  isLoading: false,
  coupon: null, // { code, discountAmount, discountType, discountValue }

  openCartDrawer: () => set({ isCartDrawerOpen: true }),
  closeCartDrawer: () => set({ isCartDrawerOpen: false }),
  toggleCartDrawer: () => set((state) => ({ isCartDrawerOpen: !state.isCartDrawerOpen })),

  fetchCart: async () => {
    try {
      set({ isLoading: true });
      const res = await cartApi.getCart();
      if (res?.data) {
        set({ cart: res.data });
      }
    } catch (err) {
      console.error('Failed to load cart:', err);
    } finally {
      set({ isLoading: false });
    }
  },

  addItem: async ({ productId, variantSku, color, size, quantity = 1, openDrawer = true }) => {
    set({ isLoading: true });
    try {
      const res = await cartApi.addToCart({ productId, variantSku, color, size, quantity });
      if (res?.data) {
        set((state) => ({
          cart: res.data,
          isCartDrawerOpen: openDrawer ? true : state.isCartDrawerOpen,
        }));
      }
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      set({ isLoading: false });
    }
  },

  updateQuantity: async (variantSku, quantity) => {
    const previousCart = get().cart;
    if (previousCart?.items) {
      const optimisticItems = previousCart.items
        .map((item) =>
          item.variantSku === variantSku ? { ...item, quantity } : item
        )
        .filter((item) => item.quantity > 0);
      set({ cart: { ...previousCart, items: optimisticItems } });
    }

    try {
      const res = await cartApi.updateQuantity(variantSku, quantity);
      if (res?.data) set({ cart: res.data });
      return { success: true };
    } catch (err) {
      // Roll back to previous state if server rejects (e.g. stock limit)
      if (previousCart) set({ cart: previousCart });
      return { success: false, error: err.message };
    }
  },

  removeItem: async (variantSku) => {
    try {
      const res = await cartApi.removeItem(variantSku);
      if (res?.data) set({ cart: res.data });
    } catch (err) {
      console.error('Failed to remove item:', err);
    }
  },

  clearCart: async () => {
    try {
      await cartApi.clearCart();
      set({ cart: { items: [] }, coupon: null });
    } catch (err) {
      console.error('Failed to clear cart:', err);
    }
  },

  applyCoupon: (couponData) => {
    set({ coupon: couponData });
  },

  removeCoupon: () => {
    set({ coupon: null });
  },

  // Computed subtotal & item count
  getItemsCount: () => {
    const items = get().cart?.items || [];
    return items.reduce((sum, item) => sum + item.quantity, 0);
  },

  getSubtotal: () => {
    const items = get().cart?.items || [];
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  },
}));
