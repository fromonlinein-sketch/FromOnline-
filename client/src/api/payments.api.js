import api from './client.js';

export const paymentsApi = {
  createRazorpayOrder: (orderId) => api.post('/payments/razorpay/create-order', { orderId }),
  checkOrderStatus: (orderId) => api.get(`/payments/razorpay/status/${orderId}`),
  verifyPayment: (data) => api.post('/payments/razorpay/verify', data),
  markFailed: (data) => api.post('/payments/razorpay/fail', data),
};
