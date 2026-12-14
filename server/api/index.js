import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { Product } from '../src/modules/products/product.model.js';
import { User } from '../src/modules/users/user.model.js';
import { ENV } from '../src/config/env.js';
import { runSeed } from '../src/seed/seed.js';

let isInitialized = false;

const applyCorsHeaders = (req, res) => {
  const origin = req.headers.origin;
  const allowedList = [
    ...(ENV.CLIENT_URL ? ENV.CLIENT_URL.split(',').map((o) => o.trim()).filter(Boolean) : []),
    'https://form-ecommerce.vercel.app',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ];

  const isVercel = origin && /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin);
  if (origin && (allowedList.includes(origin) || isVercel || ENV.NODE_ENV !== 'production')) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  } else if (!origin) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }

  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-session-id');
};

const initServerless = async () => {
  if (isInitialized) return;
  await connectDB();

  const [productCount, adminCount] = await Promise.all([
    Product.countDocuments(),
    User.countDocuments({ role: 'admin' }),
  ]);

  if (productCount === 0 || adminCount === 0) {
    await runSeed();
  } else {
    const adminEmail = (ENV.ADMIN_EMAIL || 'admin@form.com').toLowerCase();
    const existing = await User.findOne({ email: adminEmail });
    if (!existing) {
      await User.create({
        name: ENV.ADMIN_NAME || 'FROM Administrator',
        email: adminEmail,
        password: ENV.ADMIN_PASSWORD || 'Admin@FORM2026!',
        role: 'admin',
        phone: '+91 98765 43210',
        isActive: true,
      });
    }
  }

  isInitialized = true;
};

export default async function handler(req, res) {
  // Always set CORS headers first, even before DB connection
  applyCorsHeaders(req, res);

  // Immediately satisfy preflight OPTIONS requests without waiting on DB
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  try {
    await initServerless();
    return app(req, res);
  } catch (err) {
    console.error('[Vercel Serverless Error]:', err);
    return res.status(500).json({
      success: false,
      message: `Server initialization failed: ${err.message}`,
    });
  }
}
