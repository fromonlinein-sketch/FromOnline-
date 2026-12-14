export const validateCategory = (data) => {
  if (!data.name || !data.name.trim()) return { isValid: false, message: 'Category name is required' };
  return { isValid: true };
};
