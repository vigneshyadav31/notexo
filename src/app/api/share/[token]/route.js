import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import ShareLink from "@/models/ShareLink";
import { isValidPermission } from "@/lib/utils/validation";
import { ok, badRequest, unauthorized, forbidden, notFound, gone, serverError } from "@/lib/api/response";

/**
 * GET /api/share/[token] — resolve share link metadata (used by /u/[token])
 * DELETE /api/share/[token] — permanently delete (hard delete) a share link
 * PATCH /api/share/[token] — update permission or expiry
 */

export async function GET(request, { params }) {
  try {
    const { token } = await params;

    if (!token || typeof token !== "string") return badRequest("Invalid token");

    await connectDB();

    const shareLink = await ShareLink.findOne({ token });

    if (!shareLink || shareLink.isRevoked) return gone("Link invalid or revoked");

    if (shareLink.expiresAt && new Date(shareLink.expiresAt) < new Date()) {
      // Hard-delete expired link
      await ShareLink.deleteOne({ token });
      return gone("Link has expired");
    }

    // Return only noteId and permission — never ownerId or createdBy
    return ok({ noteId: shareLink.noteId.toString(), permission: shareLink.permission });
  } catch (err) {
    console.error("GET /api/share/[token] error:", err);
    return serverError();
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();

    const { token } = await params;
    if (!token || typeof token !== "string") return badRequest("Invalid token");

    await connectDB();

    const shareLink = await ShareLink.findOne({ token });
    if (!shareLink) return notFound("Link not found");

    if (shareLink.createdBy.toString() !== session.user.id) return forbidden();

    // Hard delete — permanently removed
    await ShareLink.deleteOne({ token });

    return ok();
  } catch (err) {
    console.error("DELETE /api/share/[token] error:", err);
    return serverError();
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();

    const { token } = await params;
    if (!token || typeof token !== "string") return badRequest("Invalid token");

    const body = await request.json();
    const { expiresAt, permission } = body;

    await connectDB();

    const shareLink = await ShareLink.findOne({ token });
    if (!shareLink) return notFound("Link not found");

    if (shareLink.createdBy.toString() !== session.user.id) return forbidden();

    if (expiresAt !== undefined) {
      if (expiresAt !== null) {
        const expiry = new Date(expiresAt);
        if (isNaN(expiry.getTime())) return badRequest("Invalid expiry date");
        shareLink.expiresAt = expiry;
      } else {
        shareLink.expiresAt = null;
      }
    }

    if (permission) {
      if (!isValidPermission(permission)) return badRequest("permission must be 'view' or 'edit'");
      shareLink.permission = permission;
    }

    await shareLink.save();
    return ok();
  } catch (err) {
    console.error("PATCH /api/share/[token] error:", err);
    return serverError();
  }
}
