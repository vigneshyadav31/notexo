import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";
import User from "@/models/User";
import { rateLimit, cleanupRateLimitStore } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/utils/ip";
import { isValidSlug, isValidObjectId } from "@/lib/utils/validation";
import { canWriteContent, resolvePrivateNoteAccess } from "@/lib/permissions";
import { PLAN_LIMITS } from "@/lib/constants";
import { hasReachedPrivateNoteLimit } from "@/lib/utils/planGating";
import {
  ok,
  created,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict,
  tooManyRequests,
  serverError,
  upgradeRequired,
} from "@/lib/api/response";

/**
 * GET /api/notes — list authenticated user's notes
 * POST /api/notes — create or save a note (unified content)
 */

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();

    await connectDB();
    const notes = await Note.find({ ownerId: session.user.id })
      .sort({ updatedAt: -1 })
      .lean();

    return ok({
      notes: notes.map((n) => ({
        _id: n._id.toString(),
        slug: n.slug,
        namespace: n.namespace,
        visibility: n.visibility,
        isReadOnly: n.isReadOnly,
        updatedAt: n.updatedAt,
        createdAt: n.createdAt,
      })),
    });
  } catch (err) {
    console.error("GET /api/notes error:", err);
    return serverError();
  }
}

export async function POST(request) {
  try {
    cleanupRateLimitStore();

    const ip = getClientIp(request);
    const { allowed, remaining, resetAt } = await rateLimit(`notes:ip:${ip}`, 60, 60 * 1000);
    if (!allowed) {
      return tooManyRequests(`Too many save requests. Try again after ${new Date(resetAt).toISOString()}.`);
    }

    const body = await request.json();
    const { slug, namespace = "public", content, noteId, createPrivate } = body;

    if (!slug || typeof slug !== "string") return badRequest("Invalid slug");
    if (!isValidSlug(slug)) return badRequest("Slug contains invalid characters");

    await connectDB();

    // Creating a new private note
    if (createPrivate) {
      const session = await getServerSession(authOptions);
      if (!session) return unauthorized();

      // Plan gate: enforce the free-tier private note limit server-side.
      // Always read plan fields fresh from the DB — never trust the session.
      const user = await User.findById(session.user.id)
        .select("plan planType planExpiresAt")
        .lean();
      if (!user) return unauthorized();

      const existing = await Note.findOne({
        slug: slug.toLowerCase(),
        namespace: "private",
        ownerId: session.user.id,
      });

      if (existing) return conflict("Note with this slug already exists");

      // Only count toward the limit when creating a genuinely new note.
      const privateNoteCount = await Note.countDocuments({
        ownerId: session.user.id,
        namespace: "private",
      });

      if (hasReachedPrivateNoteLimit(user, privateNoteCount)) {
        return upgradeRequired(
          `Free accounts are limited to ${PLAN_LIMITS.FREE_PRIVATE_NOTES} private notes.`,
          { feature: "private_notes" }
        );
      }

      const note = await Note.create({
        slug: slug.toLowerCase(),
        namespace: "private",
        ownerId: session.user.id,
        visibility: "private",
        content: content || null,
      });

      return created({ noteId: note._id.toString() });
    }

    // Saving content to public note
    if (namespace === "public") {
      // Fetch existing note to check access
      const existingNote = await Note.findOne({ slug: slug.toLowerCase(), namespace: "public" });

      if (existingNote) {
        // Apply canWriteContent guard
        const writeCheck = canWriteContent(existingNote);
        if (!writeCheck.allowed) {
          return forbidden(writeCheck.reason);
        }
      }

      // Upsert — only allowed if canWriteContent passes (or note doesn't exist yet)
      const note = await Note.findOneAndUpdate(
        { slug: slug.toLowerCase(), namespace: "public" },
        {
          $setOnInsert: { slug: slug.toLowerCase(), namespace: "public" },
          content,
        },
        { upsert: true, new: true, runValidators: true }
      );

      return ok({ noteId: note._id.toString(), updatedAt: note.updatedAt });
    }

    // Private note — save content by noteId
    if (noteId) {
      if (!isValidObjectId(noteId)) return badRequest("Invalid note ID format");

      const session = await getServerSession(authOptions);
      if (!session) return unauthorized();

      const note = await Note.findById(noteId);
      if (!note) return notFound("Note not found");

      // Read share token from header
      const shareToken = request.headers.get("X-Share-Token") || null;

      // Use resolvePrivateNoteAccess for full access hierarchy
      const access = await resolvePrivateNoteAccess(note, session, shareToken);

      if (!access.allowed) {
        return access.status === 401
          ? unauthorized(access.reason)
          : access.status === 410
            ? forbidden(access.reason)
            : forbidden(access.reason);
      }

      // Write requires edit or owner permission
      if (access.permission === "view") {
        return forbidden("You have view-only access to this note");
      }

      note.content = content;
      await note.save();

      return ok({ noteId: note._id.toString(), updatedAt: note.updatedAt });
    }

    return badRequest("Invalid request");
  } catch (err) {
    console.error("POST /api/notes error:", err);
    return serverError();
  }
}
