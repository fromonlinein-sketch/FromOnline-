import dotenv from 'dotenv';

export const isWorkersRuntime = () =>
  typeof globalThis.WebSocketPair !== 'undefined' ||
  globalThis.navigator?.userAgent === 'Cloudflare-Workers';

// Load local .env only when running in Node.js (not Cloudflare Workers)
if (!isWorkersRuntime()) {
  try {
    dotenv.config();
  } catch {
    // Ignore if .env is absent or filesystem is restricted
  }
}

const clean = (val, fallback = '') => (val ? String(val).trim() : fallback);

/**
 * Sync Cloudflare Worker `env` bindings/secrets into process.env so
 * shared Express modules reading ENV or process.env work identically.
 */
export const syncEnv = (bindings) => {
  if (!bindings || typeof bindings !== 'object') return;
  for (const [key, value] of Object.entries(bindings)) {
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      process.env[key] = String(value);
    }
  }
};

export const ENV = {
  get PORT() {
    return clean(process.env.PORT, 5000);
  },
  get NODE_ENV() {
    return clean(process.env.NODE_ENV, 'development');
  },
  get CLIENT_URL() {
    return clean(process.env.CLIENT_URL, 'http://localhost:5173');
  },
  get SITE_URL() {
    return clean(process.env.SITE_URL, '');
  },
  get MONGODB_URI() {
    return clean(process.env.MONGODB_URI, 'mongodb://127.0.0.1:27017/form_ecommerce');
  },

  get JWT_SECRET() {
    return clean(process.env.JWT_SECRET, 'form_super_secret_jwt_key_2026_spiritual_modernity_998877');
  },
  get JWT_EXPIRES_IN() {
    return clean(process.env.JWT_EXPIRES_IN, '7d');
  },

  get ADMIN_NAME() {
    return clean(process.env.ADMIN_NAME, 'FROM Administrator');
  },
  get ADMIN_EMAIL() {
    return clean(process.env.ADMIN_EMAIL, 'admin@form.com');
  },
  get ADMIN_PASSWORD() {
    return clean(process.env.ADMIN_PASSWORD, 'Admin@FORM2026!');
  },

  get CLOUDINARY_CLOUD_NAME() {
    return clean(process.env.CLOUDINARY_CLOUD_NAME, '');
  },
  get CLOUDINARY_API_KEY() {
    return clean(process.env.CLOUDINARY_API_KEY, '');
  },
  get CLOUDINARY_API_SECRET() {
    return clean(process.env.CLOUDINARY_API_SECRET, '');
  },

  get RAZORPAY_KEY_ID() {
    return clean(process.env.RAZORPAY_KEY_ID, 'rzp_test_placeholder');
  },
  get RAZORPAY_KEY_SECRET() {
    return clean(process.env.RAZORPAY_KEY_SECRET, 'rzp_test_secret_placeholder');
  },
  get RAZORPAY_WEBHOOK_SECRET() {
    return clean(process.env.RAZORPAY_WEBHOOK_SECRET, '');
  },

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
};
