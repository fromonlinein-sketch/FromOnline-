import api from './client.js';

export const collectionsApi = {
  getCollections: (params) => api.get('/collections', { params }),
  getCollectionBySlug: (slug) => api.get(`/collections/${slug}`),
  // Admin
  getAllAdmin: () => api.get('/collections/admin/all'),
  create: (data) => api.post('/collections/admin', data),
  update: (id, data) => api.put(`/collections/admin/${id}`, data),
  delete: (id) => api.delete(`/collections/admin/${id}`),
};
