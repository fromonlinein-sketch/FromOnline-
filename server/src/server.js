import app from './app.js';
import { connectDB } from './config/db.js';
import { ENV } from './config/env.js';
import { Product } from './modules/products/product.model.js';
import { User } from './modules/users/user.model.js';
import { runSeed } from './seed/seed.js';

const ensureAdminUser = async () => {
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
    console.log(`[Server] Ensured admin account exists: ${adminEmail}`);
  } else if (existing.role !== 'admin' || !existing.isActive) {
    existing.role = 'admin';
    existing.isActive = true;
    await existing.save();
  }
};

const startServer = async () => {
  try {
    await connectDB();

    // Auto-seed initial catalog, banners, and super admin if database is empty
    const productCount = await Product.countDocuments();
    const adminCount = await User.countDocuments({ role: 'admin' });

    if (productCount === 0 || adminCount === 0) {
      console.log('[Server] Database is uninitialized. Auto-seeding FROM Men\'s catalog and admin...');
      await runSeed();
    } else {
      await ensureAdminUser();
    }

    const server = app.listen(ENV.PORT, () => {
      console.log(`
═════════════════════════════════════════════════════
  FROM API Server Running
  Port: ${ENV.PORT}
  Environment: ${ENV.NODE_ENV}
  Health check: http://localhost:${ENV.PORT}/health
  API Base: http://localhost:${ENV.PORT}/api/v1
═════════════════════════════════════════════════════
      `);
    });

    const shutdown = async () => {
      console.log('\n[Server] Gracefully shutting down...');
      server.close(() => {
        console.log('[Server] HTTP server closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (err) {
    console.error('[Server] Fatal startup error:', err);
    process.exit(1);
  }
};

startServer();
