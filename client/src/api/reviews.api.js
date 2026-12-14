import api from './client.js';

export const reviewsApi = {
  getReviews: (params) => api.get('/reviews', { params }),
  submitReview: (data) => api.post('/reviews', data),
  // Admin
  getAllAdmin: () => api.get('/reviews/admin/all'),
  toggleStatus: (id, data) => api.patch(`/reviews/admin/${id}`, data),
  delete: (id) => api.delete(`/reviews/admin/${id}`),
};
