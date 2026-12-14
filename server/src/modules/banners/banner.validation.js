export const validateBanner = (data) => {
  if (!data.title || !data.title.trim()) return { isValid: false, message: 'Banner title is required' };
  if (!data.desktopImage?.url && !data.imageUrl) {
    return { isValid: false, message: 'Desktop image is required' };
  }
  return { isValid: true };
};
