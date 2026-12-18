/**
 * Cloudflare-Worker-safe in-memory rate limiter.
 * Avoids calling setInterval/setTimeout at module load time, which Cloudflare Workers
 * rejects during startup validation (code 10021). Expired buckets are pruned lazily
 * inside the request handler.
 */
function createRateLimiter({ windowMs, max, message }) {
  const hits = new Map();

  return (req, res, next) => {
    const now = Date.now();
    const key =
      req.headers?.['cf-connecting-ip'] ||
      req.ip ||
      req.headers?.['x-forwarded-for']?.split(',')[0]?.trim() ||
      'unknown';

    // Lazily prune expired entries when map grows
    if (hits.size > 1000) {
      for (const [k, entry] of hits) {
        if (entry.resetAt <= now) {
          hits.delete(k);
        }
      }
    }

    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;

    const remaining = Math.max(0, max - entry.count);
    const resetSeconds = Math.ceil((entry.resetAt - now) / 1000);

    res.setHeader('RateLimit-Limit', String(max));
    res.setHeader('RateLimit-Remaining', String(remaining));
    res.setHeader('RateLimit-Reset', String(resetSeconds));

    if (entry.count > max) {
      res.setHeader('Retry-After', String(resetSeconds));
      return res.status(429).json(
        message || {
          success: false,
          message: 'Too many requests, please try again later.',
        }
      );
    }

    return next();
  };
}

export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // Limit each IP to 30 requests per windowMs for auth endpoints
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
});

export const apiRateLimiter = createRateLimiter({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 300, // Limit each IP to 300 requests per minute
});
