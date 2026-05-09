// src/lib/rateLimiter.js

/**
 * Sliding window rate limiter.
 * Note: in-memory — limits are per serverless function instance.
 * For distributed rate limiting across instances, replace the store
 * with a Redis/Upstash client.
 */

const store = new Map();

/**
 * Check and increment rate limit for a given key.
 * @param {string} key - Unique identifier (IP, userId, email, etc.)
 * @param {number} limit - Max requests allowed in the window
 * @param {number} windowMs - Window duration in milliseconds
 * @returns {{ allowed: boolean, remaining: number, resetAt: number }}
 */
export function rateLimit(key, limit, windowMs) {
  const now = Date.now();
  const windowStart = now - windowMs;

  if (!store.has(key)) {
    store.set(key, []);
  }

  // Remove timestamps outside the current window
  const timestamps = store.get(key).filter((t) => t > windowStart);
  timestamps.push(now);
  store.set(key, timestamps);

  const count = timestamps.length;
  const allowed = count <= limit;
  const remaining = Math.max(0, limit - count);
  const resetAt = timestamps[0] + windowMs;

  return { allowed, remaining, resetAt };
}

/**
 * Clean up expired entries to prevent memory leaks.
 * Call this periodically or at the start of each request.
 */
export function cleanupRateLimitStore() {
  const now = Date.now();
  for (const [key, timestamps] of store.entries()) {
    const valid = timestamps.filter((t) => t > now - 24 * 60 * 60 * 1000);
    if (valid.length === 0) {
      store.delete(key);
    } else {
      store.set(key, valid);
    }
  }
}
