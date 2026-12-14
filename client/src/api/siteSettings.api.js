import api from './client.js';

export const siteSettingsApi = {
  getSettings: () => api.get('/site-settings'),
  updateSettings: (data) => api.put('/site-settings/admin', data),
};
