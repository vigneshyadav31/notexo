/**
 * Hardcoded Vercel usage for the public usage widget.
 *
 * Vercel's usage isn't easily pulled via API on this plan, so update these by
 * hand from your dashboard (Vercel → Usage) whenever you like.
 *   - `used` / `limit` are display strings copied straight from the dashboard.
 *   - `pct` is used ÷ limit × 100 (eyeball it from the dashboard bar). Values
 *     of 100+ render as "exceeded".
 *
 * MongoDB and Upstash Redis are read live elsewhere — only Vercel lives here.
 */

export const USAGE_UPDATED = "2026-06-02"; // date you last refreshed these numbers

export const VERCEL_USAGE = [
  { label: "Fluid Active CPU", used: "4h 16m", limit: "4h", pct: 107 },
  { label: "Edge Requests", used: "800K", limit: "1M", pct: 80 },
  { label: "Function Invocations", used: "534K", limit: "1M", pct: 53 },
  { label: "Fast Origin Transfer", used: "2.55 GB", limit: "10 GB", pct: 26 },
  { label: "Fluid Provisioned Memory", used: "38.4 GB-Hrs", limit: "360 GB-Hrs", pct: 11 },
  { label: "Fast Data Transfer", used: "4.98 GB", limit: "100 GB", pct: 5 },
  { label: "ISR Reads", used: "47K", limit: "1M", pct: 5 },
  { label: "Edge Request CPU Duration", used: "1m 33s", limit: "1h", pct: 3 },
  { label: "Image Optimization - Cache Reads", used: "394", limit: "300K", pct: 1 },
  { label: "Image Optimization - Transformations", used: "4", limit: "5K", pct: 1 },
];
