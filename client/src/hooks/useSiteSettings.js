import { useQuery } from '@tanstack/react-query';
import { siteSettingsApi } from '../api/siteSettings.api.js';

export const useSiteSettings = () => {
  return useQuery({
    queryKey: ['site-settings'],
    queryFn: () => siteSettingsApi.getSettings(),
    staleTime: 1000 * 60 * 10, // 10 mins
  });
};
