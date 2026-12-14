export const validateRegister = (data) => {
  if (!data.name || !data.name.trim()) return { isValid: false, message: 'Name is required' };
  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return { isValid: false, message: 'A valid email is required' };
  }
  if (!data.password || data.password.length < 6) {
    return { isValid: false, message: 'Password must be at least 6 characters long' };
  }
  return { isValid: true };
};

export const validateLogin = (data) => {
  if (!data.email || !data.email.trim()) return { isValid: false, message: 'Email is required' };
  if (!data.password) return { isValid: false, message: 'Password is required' };
  return { isValid: true };
};
