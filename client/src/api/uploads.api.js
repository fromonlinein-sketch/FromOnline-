import api from './client.js';

export const uploadsApi = {
  uploadSingle: (formData) => api.post('/uploads/single', formData),
  uploadMultiple: (formData) => api.post('/uploads/multiple', formData),
  remove: (publicId) => api.post('/uploads/delete', { publicId }),
};
