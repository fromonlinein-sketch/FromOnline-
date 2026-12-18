import dotenv from 'dotenv';
dotenv.config();

const clean = (val, fallback = '') => (val ? String(val).trim() : fallback);

export const ENV = {
  PORT: clean(process.env.PORT, 5000),
  NODE_ENV: clean(process.env.NODE_ENV, 'development'),
  CLIENT_URL: clean(process.env.CLIENT_URL, 'http://localhost:5173'),
  MONGODB_URI: clean(process.env.MONGODB_URI, 'mongodb://127.0.0.1:27017/form_ecommerce'),

  JWT_SECRET: clean(process.env.JWT_SECRET, 'form_super_secret_jwt_key_2026_spiritual_modernity_998877'),
  JWT_EXPIRES_IN: clean(process.env.JWT_EXPIRES_IN, '7d'),

  ADMIN_NAME: clean(process.env.ADMIN_NAME, 'FROM Administrator'),
  ADMIN_EMAIL: clean(process.env.ADMIN_EMAIL, 'admin@form.com'),
  ADMIN_PASSWORD: clean(process.env.ADMIN_PASSWORD, 'Admin@FORM2026!'),

  CLOUDINARY_CLOUD_NAME: clean(process.env.CLOUDINARY_CLOUD_NAME, ''),
  CLOUDINARY_API_KEY: clean(process.env.CLOUDINARY_API_KEY, ''),
  CLOUDINARY_API_SECRET: clean(process.env.CLOUDINARY_API_SECRET, ''),

  RAZORPAY_KEY_ID: clean(process.env.RAZORPAY_KEY_ID, 'rzp_test_placeholder'),
  RAZORPAY_KEY_SECRET: clean(process.env.RAZORPAY_KEY_SECRET, 'rzp_test_secret_placeholder'),
  RAZORPAY_WEBHOOK_SECRET: clean(process.env.RAZORPAY_WEBHOOK_SECRET, ''),

<<<<<<< HEAD
  SMTP_HOST: clean(process.env.SMTP_HOST, ''),
  SMTP_PORT: clean(process.env.SMTP_PORT, 587),
  SMTP_USER: clean(process.env.SMTP_USER, ''),
  SMTP_PASS: clean(process.env.SMTP_PASS, ''),
  EMAIL_FROM: clean(process.env.EMAIL_FROM, '"FROM Official" <noreply@from.clothing>'),
=======
  get SMTP_HOST() {
    return clean(process.env.SMTP_HOST, '');
  },
  get SMTP_PORT() {
    return clean(process.env.SMTP_PORT, 587);
  },
  get SMTP_USER() {
    return clean(process.env.SMTP_USER, '');
  },
  get SMTP_PASS() {
    return clean(process.env.SMTP_PASS, '');
  },
  get EMAIL_FROM() {
    return clean(process.env.EMAIL_FROM, '"FROM Official" <noreply@from.clothing>');
  },
  get RESEND_API_KEY() {
    return clean(process.env.RESEND_API_KEY, '');
  },

  get SHIPROCKET_EMAIL() {
    return clean(process.env.SHIPROCKET_EMAIL, '');
  },
  get SHIPROCKET_PASSWORD() {
    return clean(process.env.SHIPROCKET_PASSWORD, '');
  },
  get PICKUP_LOCATION() {
    return clean(process.env.PICKUP_LOCATION, 'Primary');
  },
  get PICKUP_POSTCODE() {
    return clean(process.env.PICKUP_POSTCODE, '');
  },
>>>>>>> 2a9ff27e24390b038884854996b7fc48eec0ae13
};
