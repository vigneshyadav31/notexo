import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import ShareLink from "@/models/ShareLink";
import Note from "@/models/note";
import User from "@/models/User";
import { generateShareToken } from "@/lib/share-token";
import { rateLimit, cleanupRateLimitStore } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/utils/ip";
import { isValidObjectId, isValidPermission } from "@/lib/utils/validation";
import { sanitizeShareLink } from "@/lib/utils/sanitize";
import { PLAN_LIMITS } from "@/lib/constants";
import { hasReachedShareLinkLimit } from "@/lib/utils/planGating";
import {
  ok,
  created,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  gone,
  tooManyRequests,
  serverError,
  upgradeRequired,
} from "@/lib/api/response";

/**
 * Deletes all share links for a user that are revoked or expired.
 * Runs as a pre-query cleanup — not a cron job.
 */
async function cleanupStaleLinks(userId) {
  await ShareLink.deleteMany({
    createdBy: userId,
    $or: [
      { isRevoked: true },
      { expiresAt: { $lt: new Date(), $ne: null } },
    ],
  });
}

/**
 * GET /api/share?noteId=[id] — list share links for a note
 * POST /api/share — create a new share link
 */

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();

    await connectDB();

    // Auto-cleanup stale links before fetching
    await cleanupStaleLinks(session.user.id);

    const { searchParams } = new URL(request.url);
    const noteId = searchParams.get("noteId");

    if (noteId && !isValidObjectId(noteId)) return badRequest("Invalid noteId format");

    const query = { createdBy: session.user.id };
    if (noteId) query.noteId = noteId;

    const links = await ShareLink.find(query).sort({ createdAt: -1 }).lean();

    // Fetch note slugs
    const noteIds = [...new Set(links.map((l) => l.noteId.toString()))];
    const notes = await Note.find({ _id: { $in: noteIds } })
      .select("slug")
      .lean();
    const noteMap = Object.fromEntries(
      notes.map((n) => [n._id.toString(), n.slug])
    );

    return ok({
      links: links.map((l) => ({
        token: l.token,
        noteId: l.noteId.toString(),
        noteSlug: noteMap[l.noteId.toString()] || "",
        permission: l.permission,
        expiresAt: l.expiresAt,
        isRevoked: l.isRevoked,
        createdAt: l.createdAt,
      })),
    });
  } catch (err) {
    console.error("GET /api/share error:", err);
    return serverError();
  }
}

export async function POST(request) {
  try {
    cleanupRateLimitStore();

    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();

    // Rate limit by userId for authenticated users
    const { allowed, remaining, resetAt } = await rateLimit(`share:user:${session.user.id}`, 30, 60 * 60 * 1000);
    if (!allowed) {
      return tooManyRequests(`Too many share link requests. Try again after ${new Date(resetAt).toISOString()}.`);
    }

    const body = await request.json();
    const { noteId, permission = "view", expiresAt } = body;

    if (!noteId) return badRequest("noteId required");
    if (!isValidObjectId(noteId)) return badRequest("Invalid noteId format");
    if (!isValidPermission(permission)) return badRequest("permission must be 'view' or 'edit'");

    if (expiresAt) {
      const expiry = new Date(expiresAt);
      if (isNaN(expiry.getTime()) || expiry <= new Date()) {
        return badRequest("expiresAt must be a valid future date");
      }
    }


    await connectDB();

    const note = await Note.findById(noteId);
    if (!note || note.ownerId?.toString() !== session.user.id) return forbidden();


    const user = await User.findById(session.user.id)
      .select("plan planType planExpiresAt")
      .lean();
    const activeLinkCount = await ShareLink.countDocuments({
      noteId: note._id,
      isRevoked: false,
      $or: [
        { expiresAt: null },
        { expiresAt: { $gt: new Date() } },
      ],
    });

    if (hasReachedShareLinkLimit(user, activeLinkCount)) {
      return upgradeRequired(
        `Free accounts are limited to ${PLAN_LIMITS.FREE_SHARE_LINKS_PER_NOTE} active share links per note.`,
        {
          feature: "share_links",
        }
      );
    }
    const token = generateShareToken();
    const shareLink = await ShareLink.create({
      token,
      noteId,
      permission,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      createdBy: session.user.id,
    });

    return created({
      link: {
        token: shareLink.token,
        permission: shareLink.permission,
        expiresAt: shareLink.expiresAt,
        url: `/u/${shareLink.token}`,
      },
    });
  } catch (err) {
    console.error("POST /api/share error:", err);
    return serverError();
  }
}
