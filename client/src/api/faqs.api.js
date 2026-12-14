import api from './client.js';

export const faqsApi = {
  getFaqs: () => api.get('/faqs'),
  // Admin
  getAllAdmin: () => api.get('/faqs/admin/all'),
  create: (data) => api.post('/faqs/admin', data),
  update: (id, data) => api.put(`/faqs/admin/${id}`, data),
  delete: (id) => api.delete(`/faqs/admin/${id}`),
};
