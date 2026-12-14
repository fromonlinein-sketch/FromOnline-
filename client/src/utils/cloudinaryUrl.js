/**
 * Cloudinary URL transformation helper for auto-format, quality, and responsive dimensions
 */
export const cloudinaryUrl = (url, { width = 800, quality = 'auto', format = 'auto' } = {}) => {
  if (!url || typeof url !== 'string') return '';
  if (!url.includes('cloudinary.com')) return url;

  // Insert transformations after /upload/
  const transform = `f_${format},q_${quality},w_${width},c_limit`;
  return url.replace('/upload/', `/upload/${transform}/`);
};
