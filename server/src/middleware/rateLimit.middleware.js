import rateLimit from 'express-rate-limit';

/**
 * In-memory rate-limit store without global-scope timers (setInterval),
 * which Cloudflare Workers disallows during module initialization.
 */
class WorkerSafeMemoryStore {
  constructor() {
    this.hits = new Map();
    this.windowMs = 60_000;
  }

  init(options) {
    this.windowMs = options.windowMs;
  }

  _pruneExpired(now) {
    if (this.hits.size < 1000) return;
    for (const [key, entry] of this.hits.entries()) {
      if (entry.resetAt <= now) {
        this.hits.delete(key);
      }
    }
  }

  get(key) {
    const entry = this.hits.get(key);
    if (!entry) return undefined;
    if (entry.resetAt <= Date.now()) {
      this.hits.delete(key);
      return undefined;
    }
    return { totalHits: entry.totalHits, resetTime: new Date(entry.resetAt) };
  }

  increment(key) {
    const now = Date.now();
    this._pruneExpired(now);

    const existing = this.hits.get(key);
    if (!existing || existing.resetAt <= now) {
      const next = { totalHits: 1, resetAt: now + this.windowMs };
      this.hits.set(key, next);
      return { totalHits: 1, resetTime: new Date(next.resetAt) };
    }

    existing.totalHits += 1;
    return { totalHits: existing.totalHits, resetTime: new Date(existing.resetAt) };
  }

  decrement(key) {
    const existing = this.hits.get(key);
    if (existing && existing.totalHits > 0) {
      existing.totalHits -= 1;
    }
  }

  resetKey(key) {
    this.hits.delete(key);
  }

  resetAll() {
    this.hits.clear();
  }
}

const getClientKey = (req) =>
  req.headers['cf-connecting-ip'] ||
  req.ip ||
  req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
  'unknown';

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // Limit each IP to 30 requests per windowMs for auth endpoints
  store: new WorkerSafeMemoryStore(),
  keyGenerator: getClientKey,
  validate: { ip: false, xForwardedForHeader: false },
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const apiRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 300, // Limit each IP to 300 requests per minute
  store: new WorkerSafeMemoryStore(),
  keyGenerator: getClientKey,
  validate: { ip: false, xForwardedForHeader: false },
  standardHeaders: true,
  legacyHeaders: false,
});
