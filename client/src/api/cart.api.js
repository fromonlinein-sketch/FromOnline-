import api from './client.js';

export const cartApi = {
  getCart: () => api.get('/cart'),
  addToCart: (data) => api.post('/cart/add', data),
  updateQuantity: (variantSku, quantity) => api.put(`/cart/item/${variantSku}`, { quantity }),
  removeItem: (variantSku) => api.delete(`/cart/item/${variantSku}`),
  clearCart: () => api.delete('/cart/clear'),
  syncCart: (sessionId) => api.post('/cart/sync', { sessionId }),
};
