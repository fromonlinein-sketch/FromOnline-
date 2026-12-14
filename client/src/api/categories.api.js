import api from './client.js';

export const categoriesApi = {
  getCategories: () => api.get('/categories'),
  getCategoryBySlug: (slug) => api.get(`/categories/${slug}`),
  // Admin
  getAllAdmin: () => api.get('/categories/admin/all'),
  create: (data) => api.post('/categories/admin', data),
  update: (id, data) => api.put(`/categories/admin/${id}`, data),
  delete: (id) => api.delete(`/categories/admin/${id}`),
};
