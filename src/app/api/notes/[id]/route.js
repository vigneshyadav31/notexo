import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";
import { rateLimit, cleanupRateLimitStore } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/utils/ip";
import { isValidObjectId } from "@/lib/utils/validation";
import { ok, badRequest, unauthorized, forbidden, notFound, tooManyRequests, serverError } from "@/lib/api/response";

/**
 * GET /api/notes/[id] — get note settings (owner only)
 * Returns: visibility, isReadOnly, sharedWith (with usernames)
 */
export async function GET(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();

    const { id } = await params;
    if (!isValidObjectId(id)) return badRequest("Invalid note ID format");

    await connectDB();

    const note = await Note.findById(id)
      .populate("sharedWith.userId", "username")
      .lean();
    if (!note) return notFound("Note not found");
    if (note.ownerId?.toString() !== session.user.id) return forbidden();

    // Filter out expired entries from the response
    const now = new Date();
    const activeSharedWith = (note.sharedWith || []).filter(
      (s) => !s.expiresAt || new Date(s.expiresAt) >= now
    );
    const hasExpired = (note.sharedWith || []).length > activeSharedWith.length;

    // Fire-and-forget cleanup if expired entries exist
    if (hasExpired) {
      import("@/lib/services/accessService")
        .then(({ cleanExpiredAccess }) => cleanExpiredAccess(note._id))
        .catch(console.error);
    }

    return ok({
      note: {
        _id: note._id.toString(),
        slug: note.slug,
        namespace: note.namespace,
        visibility: note.visibility,
        isReadOnly: note.isReadOnly,
        sharedWith: activeSharedWith.map((s) => ({
          userId: s.userId?._id?.toString() || s.userId?.toString(),
          username: s.userId?.username || "unknown",
          permission: s.permission,
          source: s.source || "direct",
          expiresAt: s.expiresAt || null,
          accessRequestId: s.accessRequestId?.toString() || null,
        })),
      },
    });
  } catch (err) {
    console.error("GET /api/notes/[id] error:", err);
    return serverError();
  }
}

/**
 * DELETE /api/notes/[id] — delete a note (owner only)
 */

export async function DELETE(request, { params }) {
  try {
    cleanupRateLimitStore();

    const ip = getClientIp(request);
    const { allowed, remaining, resetAt } = await rateLimit(`notes-delete:ip:${ip}`, 60, 60 * 1000);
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
