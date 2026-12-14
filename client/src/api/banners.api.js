import api from './client.js';

export const bannersApi = {
  getBanners: (params) => api.get('/banners', { params }),
  // Admin
  getAllAdmin: () => api.get('/banners/admin/all'),
  create: (data) => api.post('/banners/admin', data),
  update: (id, data) => api.put(`/banners/admin/${id}`, data),
  delete: (id) => api.delete(`/banners/admin/${id}`),
};
