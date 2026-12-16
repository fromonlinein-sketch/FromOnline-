import { DurableObject } from 'cloudflare:workers';
import { httpServerHandler } from 'cloudflare:node';
import app from './app.js';
import { connectDB } from './config/db.js';
import { ENV, syncEnv } from './config/env.js';
import { Product } from './modules/products/product.model.js';
import { User } from './modules/users/user.model.js';
import { runSeed } from './seed/seed.js';

const WORKER_PORT = 8080;

app.listen(WORKER_PORT);
const nodeHandler = httpServerHandler({ port: WORKER_PORT });

/**
 * Persistent Durable Object hosting the Express + Mongoose backend.
 * Keeps the MongoDB Atlas TCP/TLS pool alive across requests without
 * Cloudflare Worker cross-request I/O context cancellation.
 */
export class BackendServer extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.isInitialized = false;
    this.initPromise = null;
  }

  async ensureInitialized() {
    if (this.isInitialized) return;
    if (!this.initPromise) {
      this.initPromise = (async () => {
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

        this.isInitialized = true;
      })().catch((err) => {
        this.initPromise = null;
        throw err;
      });
    }
    return this.initPromise;
  }

  async fetch(request) {
    syncEnv(this.env);

    try {
      await this.ensureInitialized();
      return await nodeHandler.fetch(request, this.env, this.ctx);
    } catch (err) {
      console.error('[Cloudflare Worker DO Error]:', err);
      return new Response(
        JSON.stringify({
          success: false,
          message: `Worker initialization failed: ${err.message}`,
        }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
  }
}

export default {
  async fetch(request, env) {
    const id = env.BACKEND_SERVER.idFromName('fromonline-api-primary');
    const stub = env.BACKEND_SERVER.get(id);
    return stub.fetch(request);
  },
};
