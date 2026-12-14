/**
 * Optimizes Cloudinary image URLs with f_auto,q_auto and responsive width.
 * Leaves non-Cloudinary URLs untouched.
 */
export const optimizeCloudinaryUrl = (url, width = 800) => {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }

  // Avoid double-transforming if f_auto or q_auto is already present
  if (url.includes('/upload/f_auto') || url.includes('/upload/q_auto')) {
    return url;
  }

  const transform = width ? `f_auto,q_auto,w_${width}` : 'f_auto,q_auto';
  return url.replace('/upload/', `/upload/${transform}/`);
};

/**
 * Generates responsive srcset string for Cloudinary URLs.
 */
export const getCloudinarySrcSet = (url, widths = [400, 800, 1200]) => {
  if (!url || typeof url !== 'string' || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return undefined;
  }
  return widths.map((w) => `${optimizeCloudinaryUrl(url, w)} ${w}w`).join(', ');
};

