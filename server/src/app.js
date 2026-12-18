import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import { ENV } from './config/env.js';
import routes from './routes.js';
import { errorHandler } from './middleware/error.middleware.js';
import { apiRateLimiter } from './middleware/rateLimit.middleware.js';

const app = express();
app.set('trust proxy', 1); // Required behind Vercel/Render/Nginx proxies for rate limiting & secure cookies

// Security HTTP headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// Cross-Origin Resource Sharing
const allowedOrigins = [
  ...(ENV.CLIENT_URL ? ENV.CLIENT_URL.split(',').map((o) => o.trim()).filter(Boolean) : []),
  ...(process.env.SITE_URL ? [process.env.SITE_URL.trim().replace(/\/+$/, '')] : []),
  'https://fromonline.in',
  'https://www.fromonline.in',
  'https://form-ecommerce.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const isVercelPreview = /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin);
    if (allowedOrigins.includes(origin) || isVercelPreview || ENV.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-session-id'],
};

app.options('*', cors(corsOptions));
app.use(cors(corsOptions));

// Body parsers (capture rawBody for Razorpay webhook signature verification)
app.use(
  express.json({
    limit: '10mb',
    verify: (req, _res, buf) => {
      req.rawBody = buf.toString('utf8');
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Global API rate limiter
app.use('/api', apiRateLimiter);

// Edge-cache public read-only catalog endpoints on Vercel CDN for faster loads
app.use((req, res, next) => {
  if (
    req.method === 'GET' &&
    /^\/(api\/v1\/)?(categories|collections|banners|site-settings|pages|faqs)/.test(req.path) &&
    !req.path.includes('/admin')
  ) {
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  }
  next();
});

// Health check endpoint (shows active MongoDB database & host)
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'FROM API Server',
    environment: ENV.NODE_ENV,
    database: {
      connected: mongoose.connection?.readyState === 1,
      name: mongoose.connection?.name || 'unknown',
      host: mongoose.connection?.host || 'unknown',
    },
  });
});

// Dynamic sitemap endpoint
app.get('/sitemap.xml', async (req, res) => {
  try {
    const { Product } = await import('./modules/products/product.model.js');
    const { Category } = await import('./modules/categories/category.model.js');
    const { Collection } = await import('./modules/collections/collection.model.js');
    const { Page } = await import('./modules/pages/page.model.js');

    const [products, categories, collections, pages] = await Promise.all([
      Product.find({ status: 'published' }).select('slug updatedAt'),
      Category.find({ isActive: true }).select('slug updatedAt'),
      Collection.find({ isActive: true }).select('slug updatedAt'),
      Page.find({ isPublished: true }).select('slug updatedAt'),
    ]);

    const baseUrl = (
      process.env.SITE_URL ||
      ENV.CLIENT_URL ||
      'https://form-ecommerce.vercel.app'
    ).replace(/\/+$/, '');

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    xml += `  <url><loc>${baseUrl}/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>\n`;

    products.forEach((p) => {
      xml += `  <url><loc>${baseUrl}/product/${p.slug}</loc><lastmod>${p.updatedAt.toISOString().split('T')[0]}</lastmod><priority>0.8</priority></url>\n`;
    });

    categories.forEach((c) => {
      xml += `  <url><loc>${baseUrl}/category/${c.slug}</loc><priority>0.7</priority></url>\n`;
    });

    collections.forEach((c) => {
      xml += `  <url><loc>${baseUrl}/collection/${c.slug}</loc><priority>0.7</priority></url>\n`;
    });

    pages.forEach((p) => {
      xml += `  <url><loc>${baseUrl}/page/${p.slug}</loc><priority>0.5</priority></url>\n`;
    });

    xml += `</urlset>`;

    res.header('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) {
    res.status(500).send('Error generating sitemap');
  }
});

// Mount modular API routes under /api/v1, /api, and / fallback
app.use('/api/v1', routes);
app.use('/api', routes);
app.use('/', routes);

// 404 handler for unknown routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized Error Middleware
app.use(errorHandler);

export default app;
