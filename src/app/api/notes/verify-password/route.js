import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";
import { getUnifiedContent } from "@/lib/notes";
import bcrypt from "bcryptjs";
import { rateLimit, cleanupRateLimitStore } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/utils/ip";
import { isValidSlug } from "@/lib/utils/validation";
import { ok, badRequest, unauthorized, notFound, tooManyRequests, serverError } from "@/lib/api/response";

/**
 * POST /api/notes/verify-password — verify and DESTROY password for protected note
 * Body: { slug, password }
 *
 * On correct password:
 *   - Permanently deletes passwordHash from the note document
 *   - Returns full note content so client can render immediately
 *   - Note transitions to Mode 1 (open) or Mode 2 (read-only, no password)
 *   - No session, no cookie — the password is simply gone
 */

export async function POST(request) {
  try {
    cleanupRateLimitStore();

    const ip = getClientIp(request);
    const { allowed, remaining, resetAt } = await rateLimit(`unlock:ip:${ip}`, 10, 15 * 60 * 1000);
    if (!allowed) {
      return tooManyRequests(`Too many password attempts. Try again after ${new Date(resetAt).toISOString()}.`);
    }

    const body = await request.json();
    const { slug, password } = body;

    if (!slug || typeof slug !== "string") {
      return badRequest("Slug is required");
    }
    if (!isValidSlug(slug)) {
      return badRequest("Invalid slug format");
    }
    if (!password || typeof password !== "string") {
      return badRequest("Password is required");
    }

    await connectDB();

    const note = await Note.findOne({ slug: slug.toLowerCase(), namespace: "public" });
    if (!note || !note.passwordHash) {
      return notFound("Not found");
    }

    const isValid = await bcrypt.compare(password, note.passwordHash);
    if (!isValid) {
      return unauthorized("Wrong password");
    }

    // ─── Password correct: DESTROY it permanently ───
    note.passwordHash = null;
    await note.save();

    // Return full content so client can render immediately without a second request
    const content = getUnifiedContent(note);

    return ok({
      content,
      isReadOnly: note.isReadOnly,
      noteId: note._id.toString(),
    });
  } catch (err) {
    console.error("Verify password error:", err);
    return serverError();
  }
}
