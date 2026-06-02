import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import AccessRequest from "@/models/AccessRequest";
import Note from "@/models/note";
import { rateLimit, cleanupRateLimitStore } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/utils/ip";
import { isValidObjectId } from "@/lib/utils/validation";
import { ok, badRequest, unauthorized, forbidden, notFound, conflict, tooManyRequests, serverError } from "@/lib/api/response";

/**
 * GET /api/access-requests?noteId=[id] — list requests for a note (owner only)
 * POST /api/access-requests — create an access request (authenticated user)
 */

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();

    await connectDB();

    const { searchParams } = new URL(request.url);
    const noteId = searchParams.get("noteId");

    if (noteId && !isValidObjectId(noteId)) return badRequest("Invalid noteId format");

    let query = {};
    if (noteId) {
      // Verify ownership
      const note = await Note.findById(noteId);
      if (!note || note.ownerId?.toString() !== session.user.id) return forbidden();
      query.noteId = noteId;
    } else {
      // Return all requests for notes the current user owns
      const ownedNotes = await Note.find({ ownerId: session.user.id })
        .select("_id slug")
        .lean();
      const noteIds = ownedNotes.map((n) => n._id);
      query.noteId = { $in: noteIds };
    }

    const requests = await AccessRequest.find(query)
      .populate("requestedBy", "username email")
      .sort({ requestedAt: -1 })
      .lean();

    const ownedNotes = await Note.find({ ownerId: session.user.id })
      .select("_id slug")
      .lean();
    const noteMap = Object.fromEntries(
      ownedNotes.map((n) => [n._id.toString(), n.slug])
    );

    return ok({
      requests: requests.map((r) => ({
        _id: r._id.toString(),
        noteId: r.noteId.toString(),
        noteSlug: noteMap[r.noteId.toString()] || "",
        requestedBy: r.requestedBy?._id?.toString(),
        requestedByUsername: r.requestedBy?.username || "Unknown",
        status: r.status,
        resolvedPermission: r.resolvedPermission,
        resolvedExpiry: r.resolvedExpiry,
        requestedAt: r.requestedAt,
        resolvedAt: r.resolvedAt,
      })),
    });
  } catch (err) {
    console.error("GET /api/access-requests error:", err);
    return serverError();
  }
}

export async function POST(request) {
  try {
    cleanupRateLimitStore();

    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();

    // Rate limit by userId
    const { allowed, remaining, resetAt } = await rateLimit(`access-req:user:${session.user.id}`, 10, 60 * 60 * 1000);
    if (!allowed) {
      return tooManyRequests(`Too many access requests. Try again after ${new Date(resetAt).toISOString()}.`);
    }

    const body = await request.json();
    const { noteId } = body;

    if (!noteId) return badRequest("noteId required");
    if (!isValidObjectId(noteId)) return badRequest("Invalid noteId format");

    await connectDB();

    const existing = await AccessRequest.findOne({
      noteId,
      requestedBy: session.user.id,
      status: "pending",
    });

    if (existing) return conflict("Request already pending");

    await AccessRequest.create({ noteId, requestedBy: session.user.id });

    return ok({ message: "Request sent" });
  } catch (err) {
    console.error("POST /api/access-requests error:", err);
    return serverError();
  }
}
