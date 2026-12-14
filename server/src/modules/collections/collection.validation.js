export const validateCollection = (data) => {
  if (!data.name || !data.name.trim()) return { isValid: false, message: 'Collection name is required' };
  return { isValid: true };
};
