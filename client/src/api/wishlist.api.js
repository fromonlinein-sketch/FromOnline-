import api from './client.js';

export const wishlistApi = {
  getWishlist: () => api.get('/wishlist'),
  toggleItem: (productId) => api.post('/wishlist/toggle', { productId }),
};
