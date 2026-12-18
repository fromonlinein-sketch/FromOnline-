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

  RAZORPAY_KEY_ID: clean(process.env.RAZORPAY_KEY_ID, ''),
  RAZORPAY_KEY_SECRET: clean(process.env.RAZORPAY_KEY_SECRET, ''),
  RAZORPAY_WEBHOOK_SECRET: clean(process.env.RAZORPAY_WEBHOOK_SECRET, ''),

  SMTP_HOST: clean(process.env.SMTP_HOST, ''),
  SMTP_PORT: clean(process.env.SMTP_PORT, 587),
  SMTP_USER: clean(process.env.SMTP_USER, ''),
  SMTP_PASS: clean(process.env.SMTP_PASS, ''),
  EMAIL_FROM: clean(process.env.EMAIL_FROM, '"FROM Official" <noreply@from.clothing>'),
  SITE_URL: clean(process.env.SITE_URL, 'https://fromonline.in'),
};

/**
 * Sync Cloudflare Worker bindings/secrets (this.env) into process.env and ENV
 */
export const syncEnv = (workerEnv = {}) => {
  if (!workerEnv || typeof workerEnv !== 'object') return;

  const applyValue = (key, val) => {
    if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
      const cleaned = clean(val);
      process.env[key] = cleaned;
      if (key in ENV) {
        ENV[key] = key === 'PORT' || key === 'SMTP_PORT' ? Number(cleaned) || ENV[key] : cleaned;
      }
    }
  };

  for (const key of Object.keys(ENV)) {
    if (workerEnv[key] !== undefined) {
      applyValue(key, workerEnv[key]);
    }
  }

  for (const [key, val] of Object.entries(workerEnv)) {
    applyValue(key, val);
  }
};
