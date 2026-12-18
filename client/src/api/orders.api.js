import api from './client.js';

export const ordersApi = {
  checkout: (data) => api.post('/orders/checkout', data),
  getMyOrders: () => api.get('/orders/my-orders'),
  getOrderDetail: (id) => api.get(`/orders/${id}`),
  getOrderStatus: (id) => api.get(`/orders/${id}/status`),
  trackOrder: (data) => api.post('/orders/track', data),
  getLiveTracking: (id) => api.get(`/orders/${id}/track`),
  cancelOrder: (id, reason) => api.post(`/orders/${id}/cancel`, { reason }),
  returnOrder: (id, data) => api.post(`/orders/${id}/return`, data),
  sendInvoice: (id) => api.post(`/orders/${id}/send-invoice`),
  abandonPending: (id) => api.delete(`/orders/${id}/abandon`),
  // Admin
  getAllAdmin: (params) => api.get('/orders/admin/all', { params }),
  updateStatus: (id, data) => api.patch(`/orders/admin/${id}/status`, data),
  shipOrderAdmin: (id) => api.post(`/admin/orders/${id}/ship`),
  deleteOrderAdmin: (id) => api.delete(`/orders/admin/${id}`),
};
