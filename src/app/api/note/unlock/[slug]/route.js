// src/app/api/note/unlock/[slug]/route.js
import { NextResponse } from "next/server";
import { verifyPassword, removeProtection, getNoteBySlug } from "@/lib/notes";
import { checkAndRecordAttempt, resetAttempts } from "@/lib/rateLimiter";

/**
 * POST /api/note/unlock/[slug]
 * body: { password }
 *
 * Rate-limits attempts per IP+slug.
 */
export async function POST(request, routerContext) {
  const { slug } = await routerContext.params;
  try {
    const body = await request.json();
    const { password } = body || {};

    if (!slug) {
      return new NextResponse(JSON.stringify({ success: false, message: "Slug required" }), { status: 400, headers: { "Content-Type": "application/json" } });
    }
    if (!password || typeof password !== "string") {
      return new NextResponse(JSON.stringify({ success: false, message: "Password required" }), { status: 400, headers: { "Content-Type": "application/json" } });
    }

    // obtain IP — best-effort: check x-forwarded-for else fallback
    const xff = request.headers.get("x-forwarded-for");
    const ip = (xff && xff.split(",")[0].trim()) || request.headers.get("x-real-ip") || "unknown";

    // rate-limit check
    const limiter = checkAndRecordAttempt(ip, slug);
    if (!limiter.allowed) {
      const res = new NextResponse(JSON.stringify({ success: false, message: "Too many attempts. Try later." }), {
        status: 429,
        headers: { "Content-Type": "application/json", "Retry-After": String(limiter.retryAfter || 60) },
      });
      return res;
    }

    const note = await getNoteBySlug(slug, false);
    if (!note) {
      return new NextResponse(JSON.stringify({ success: false, message: "Note not found" }), { status: 404, headers: { "Content-Type": "application/json" } });
    }

    // if note is not protected, return 200 (idempotent)
    if (!note.isProtected) {
      return new NextResponse(JSON.stringify({ success: true, message: "Note is not protected", data: { slug } }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    const ok = await verifyPassword(slug, password);
    if (!ok) {
      return new NextResponse(JSON.stringify({ success: false, message: "Invalid password" }), { status: 401, headers: { "Content-Type": "application/json" } });
    }

    // successful unlock - remove protection (intentional behaviour)
    await removeProtection(slug);

    // reset attempts on success
    resetAttempts(ip, slug);

    return new NextResponse(JSON.stringify({ success: true, message: "Unlocked" }), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (err) {
    console.error("Unlock error:", err);
    return new NextResponse(JSON.stringify({ success: false, message: "Server error" }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
}
