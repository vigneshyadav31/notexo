// src/lib/rateLimiter.js

/**
 * Simple in-memory rate limiter for unlock attempts.
 * Keyed by `${ip}:${slug}`.
 *
 * Config:
 * - maxAttempts: attempts allowed before lock
 * - windowMs: rolling window in ms for counting attempts
 * - lockTimeMs: how long to block after hitting maxAttempts
 *
 * NOTE: This is process-local. Use Redis for multiple instances.
 */

const limiterStore = new Map();

const DEFAULTS = {
  maxAttempts: 5,
  windowMs: 10 * 60 * 1000, // 10 minutes
  lockTimeMs: 15 * 60 * 1000, // 15 minutes lock after threshold
};

function _now() {
  return Date.now();
}

function _getKey(ip, slug) {
  return `${ip || "unknown"}:${slug || "global"}`;
}

export function checkAndRecordAttempt(ip, slug, opts = {}) {
  const { maxAttempts, windowMs, lockTimeMs } = { ...DEFAULTS, ...(opts || {}) };
  const key = _getKey(ip, slug);
  const record = limiterStore.get(key) || {
    attempts: [],
    lockedUntil: 0,
  };

  const now = _now();

  // If currently locked
  if (record.lockedUntil && record.lockedUntil > now) {
    limiterStore.set(key, record);
    return {
      allowed: false,
      reason: "LOCKED",
      retryAfter: Math.ceil((record.lockedUntil - now) / 1000), // seconds
    };
  }

  // purge old attempts
  record.attempts = record.attempts.filter((ts) => ts > now - windowMs);

  // add this attempt
  record.attempts.push(now);

  // exceeded?
  if (record.attempts.length > maxAttempts) {
    record.lockedUntil = now + lockTimeMs;
    limiterStore.set(key, record);
    return {
      allowed: false,
      reason: "TOO_MANY_ATTEMPTS",
      retryAfter: Math.ceil((record.lockedUntil - now) / 1000),
    };
  }

  limiterStore.set(key, record);
  return { allowed: true, remaining: maxAttempts - record.attempts.length };
}

/**
 * Administrative: reset attempts for a key
 */
export function resetAttempts(ip, slug) {
  const key = _getKey(ip, slug);
  limiterStore.delete(key);
}

export function getStatus(ip, slug) {
  const key = _getKey(ip, slug);
  const record = limiterStore.get(key);
  return record || null;
}
