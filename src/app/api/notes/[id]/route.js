import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";
import { rateLimit, cleanupRateLimitStore } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/utils/ip";
import { isValidObjectId } from "@/lib/utils/validation";
import { ok, badRequest, unauthorized, forbidden, notFound, tooManyRequests, serverError } from "@/lib/api/response";

/**
 * DELETE /api/notes/[id] — delete a note (owner only)
 */

export async function DELETE(request, { params }) {
  try {
    cleanupRateLimitStore();

    const ip = getClientIp(request);
    const { allowed, remaining, resetAt } = rateLimit(`notes-delete:ip:${ip}`, 60, 60 * 1000);
    if (!allowed) {
      return tooManyRequests(`Too many requests. Try again after ${new Date(resetAt).toISOString()}.`);
    }

    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();

    const { id } = await params;
    if (!isValidObjectId(id)) return badRequest("Invalid note ID format");

    await connectDB();

    const note = await Note.findById(id);
    if (!note) return notFound("Note not found");

    if (note.ownerId?.toString() !== session.user.id) return forbidden();

    await Note.findByIdAndDelete(id);
    return ok();
  } catch (err) {
    console.error("DELETE /api/notes/[id] error:", err);
    return serverError();
  }
}
