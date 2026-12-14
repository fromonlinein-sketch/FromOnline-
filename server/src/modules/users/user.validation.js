export const validateUserUpdate = (data) => {
  if (data.name !== undefined && !data.name.trim()) {
    return { isValid: false, message: 'Name cannot be empty' };
  }
  return { isValid: true };
};

export const validateAddress = (data) => {
  const required = ['name', 'phone', 'street', 'city', 'state', 'pincode'];
  for (const field of required) {
    if (!data[field] || !String(data[field]).trim()) {
      return { isValid: false, message: `${field} is required` };
    }
  }
  return { isValid: true };
};
