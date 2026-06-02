/**
 * Resource-usage snapshot for the public usage widget — one metric per provider.
 *
 * - Vercel: hardcoded list (src/lib/usageData.js) collapsed to its most-used
 *   resource (the binding constraint that decides if the project gets paused).
 * - MongoDB storage: live, via db.stats().
 * - Upstash Redis: live, via DBSIZE.
 *
 * Best-effort and cached — a failure here must never break a page.
 */

import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { VERCEL_USAGE, USAGE_UPDATED } from "@/lib/usageData";

const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const useUpstash = Boolean(UPSTASH_URL && UPSTASH_TOKEN);

const MONGO_LIMIT_MB = Number(process.env.USAGE_MONGO_LIMIT_MB) || 512; // Atlas M0
const REDIS_KEYS_LIMIT = Number(process.env.USAGE_REDIS_KEYS_LIMIT) || 10_000;
const FREE_UNTIL = process.env.USAGE_FREE_UNTIL || null;

const CACHE_TTL_MS = 5 * 60 * 1000;
let cache = { at: 0, data: null };

async function upstashCommand(pathSegments) {
  const url = `${UPSTASH_URL}/${pathSegments.map(encodeURIComponent).join("/")}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Upstash ${res.status}`);
  const data = await res.json();
  return data?.result;
}

async function getRedisKeyCount() {
  if (!useUpstash) return null;
  try {
    return Number(await upstashCommand(["dbsize"])) || 0;
  } catch {
    return null;
  }
}

async function getMongoUsageMB() {
  try {
    await connectDB();
    const stats = await mongoose.connection.db.stats();
    const bytes = (stats.dataSize || 0) + (stats.indexSize || 0);
    return Math.round((bytes / (1024 * 1024)) * 10) / 10;
  } catch {
    return null;
  }
}

function pctOf(used, limit) {
  if (!limit || used == null) return 0;
  return Math.round((used / limit) * 100);
}

function formatCompact(n) {
  if (n == null) return "0";
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

/** Collapse the hardcoded Vercel list to its highest-utilisation resource. */
function vercelMetric() {
  if (!VERCEL_USAGE.length) return null;
  const top = VERCEL_USAGE.reduce(
    (a, b) => ((b.pct || 0) > (a.pct || 0) ? b : a),
    VERCEL_USAGE[0]
  );
  return {
    key: "vercel",
    provider: "Vercel",
    detail: `${top.label} · ${top.used} / ${top.limit}`,
    pct: top.pct || 0,
  };
}

/** Returns a cached, one-per-provider usage snapshot. */
export async function getUsageSnapshot() {
  const now = Date.now();
  if (cache.data && now - cache.at < CACHE_TTL_MS) {
    return cache.data;
  }

  const [mongoMB, redisKeys] = await Promise.all([
    getMongoUsageMB(),
    getRedisKeyCount(),
  ]);

  const resources = [];

  const vercel = vercelMetric();
  if (vercel) resources.push(vercel);

  if (mongoMB != null) {
    resources.push({
      key: "mongo",
      provider: "MongoDB",
      detail: `${mongoMB} MB / ${MONGO_LIMIT_MB} MB`,
      pct: pctOf(mongoMB, MONGO_LIMIT_MB),
    });
  }

  if (redisKeys != null) {
    resources.push({
      key: "redis",
      provider: "Upstash Redis",
      detail: `${formatCompact(redisKeys)} / ${formatCompact(REDIS_KEYS_LIMIT)} keys`,
      pct: pctOf(redisKeys, REDIS_KEYS_LIMIT),
    });
  }

  const peakPct = resources.reduce((max, r) => Math.max(max, r.pct || 0), 0);
  const exceeded = resources.some((r) => (r.pct || 0) >= 100);

  const data = {
    updatedAt: USAGE_UPDATED,
    freeUntil: FREE_UNTIL,
    peakPct,
    exceeded,
    resources,
  };

  cache = { at: now, data };
  return data;
}
