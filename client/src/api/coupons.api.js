import api from './client.js';

export const couponsApi = {
  validateCoupon: (code, cartTotal) => api.post('/coupons/validate', { code, cartTotal }),
  // Admin
  getAllAdmin: () => api.get('/coupons/admin/all'),
  create: (data) => api.post('/coupons/admin', data),
  update: (id, data) => api.put(`/coupons/admin/${id}`, data),
  delete: (id) => api.delete(`/coupons/admin/${id}`),
};
