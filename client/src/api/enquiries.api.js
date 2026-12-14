import api from './client.js';

export const enquiriesApi = {
  submit: (data) => api.post('/enquiries', data),
  // Admin
  getAllAdmin: (params) => api.get('/enquiries/admin/all', { params }),
  update: (id, data) => api.patch(`/enquiries/admin/${id}`, data),
  delete: (id) => api.delete(`/enquiries/admin/${id}`),
};
