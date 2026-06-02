// src/lib/rateLimiter.js

/**
 * Hybrid rate limiter.
 *
 * - When UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN are configured, uses
 *   Upstash Redis (a fixed-window counter via INCR + PEXPIRE) so limits are
 *   shared across all serverless instances. No SDK dependency — plain REST.
 * - Otherwise falls back to an in-memory sliding window (per-instance; fine for
 *   local/dev or single-instance deployments).
 *
 * `rateLimit` is async. Callers must await it.
 */

const store = new Map();

const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const useUpstash = Boolean(UPSTASH_URL && UPSTASH_TOKEN);

function inMemoryLimit(key, limit, windowMs) {
  const now = Date.now();
  const windowStart = now - windowMs;

  const timestamps = (store.get(key) || []).filter((t) => t > windowStart);
  timestamps.push(now);
  store.set(key, timestamps);

  const count = timestamps.length;
  return {
    allowed: count <= limit,
    remaining: Math.max(0, limit - count),
    resetAt: timestamps[0] + windowMs,
  };
}

async function upstashLimit(key, limit, windowMs) {
  // One pipelined round-trip: increment the counter and, only if it's new,
  // attach the window TTL (PEXPIRE ... NX).
  const redisKey = `rl:${key}`;
  const res = await fetch(`${UPSTASH_URL}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${UPSTASH_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", redisKey],
      ["PEXPIRE", redisKey, String(windowMs), "NX"],
    ]),
    cache: "no-store",
  });

  if (!res.ok) throw new Error(`Upstash REST error ${res.status}`);

  const data = await res.json();
  const count = Number(data?.[0]?.result ?? 0);
  return {
    allowed: count <= limit,
    remaining: Math.max(0, limit - count),
    resetAt: Date.now() + windowMs,
  };
}

/**
 * Check and increment the rate limit for a key.
 * @param {string} key - Unique identifier (IP, userId, email, etc.)
 * @param {number} limit - Max requests allowed in the window
 * @param {number} windowMs - Window duration in milliseconds
 * @returns {Promise<{ allowed: boolean, remaining: number, resetAt: number }>}
 */
export async function rateLimit(key, limit, windowMs) {
  if (useUpstash) {
    try {
      return await upstashLimit(key, limit, windowMs);
    } catch (err) {
      // Fail safe: degrade to in-memory rather than blocking or crashing.
      console.error("Rate limiter (Upstash) failed, using in-memory fallback:", err.message);
      return inMemoryLimit(key, limit, windowMs);
    }
  }
  return inMemoryLimit(key, limit, windowMs);
}

/**
 * Prune stale in-memory entries to prevent unbounded growth.
 * No-op effect when Upstash is handling limits (the in-memory store stays empty).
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
