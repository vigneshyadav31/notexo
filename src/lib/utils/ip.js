/**
 * Extract the real client IP from a Next.js request.
 * Checks x-forwarded-for (Vercel/proxies), x-real-ip, then falls back.
 */
export function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "unknown";
}
