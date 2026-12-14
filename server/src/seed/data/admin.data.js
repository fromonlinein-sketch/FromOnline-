export const adminData = {
  name: process.env.ADMIN_NAME || 'FROM Administrator',
  email: (process.env.ADMIN_EMAIL || 'admin@form.com').toLowerCase(),
  password: process.env.ADMIN_PASSWORD || 'Admin@FORM2026!',
  role: 'admin',
  phone: '+91 98765 43210',
  isActive: true,
};
