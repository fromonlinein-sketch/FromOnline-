import api from './client.js';

export const shippingApi = {
  checkPincode: (pincode, params = {}) =>
    api.get('/shipping/check', {
      params: { pincode, ...params },
    }),
};
