import api from './client.js';

export const pagesApi = {
  getPages: () => api.get('/pages'),
  getPageBySlug: (slug) => api.get(`/pages/${slug}`),
  // Admin
  getAllAdmin: () => api.get('/pages/admin/all'),
  create: (data) => api.post('/pages/admin', data),
  update: (id, data) => api.put(`/pages/admin/${id}`, data),
  delete: (id) => api.delete(`/pages/admin/${id}`),
};
