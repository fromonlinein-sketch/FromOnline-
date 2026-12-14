export const validateProduct = (data) => {
  if (!data.name || !data.name.trim()) return { isValid: false, message: 'Product name is required' };
  if (data.price === undefined || Number(data.price) < 0) {
    return { isValid: false, message: 'Valid price is required' };
  }
  if (!data.category) return { isValid: false, message: 'Product category is required' };
  return { isValid: true };
};
