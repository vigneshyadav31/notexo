import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";
import User from "@/models/User";
import { grantAccess, updateAccess, revokeAccess } from "@/lib/services/accessService";
import { isValidPermission } from "@/lib/utils/validation";
import { ok, badRequest, unauthorized, forbidden, notFound, serverError } from "@/lib/api/response";

/**
 * POST /api/notes/[id]/shared-with — direct share by username
 * Body: { username, permission, expiresAt? }
 *
 * PATCH /api/notes/[id]/shared-with — update permission/expiry
 * Body: { userId, permission?, expiresAt? }
 *
 * DELETE /api/notes/[id]/shared-with — revoke access
 * Body: { userId }
 */

export async function POST(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();

    const { id } = await params;
    const body = await request.json();
    const { username, permission = "view", expiresAt } = body;

    if (!username || typeof username !== "string") {
      return badRequest("username required");
    }
    if (!isValidPermission(permission)) {
      return badRequest("permission must be 'view' or 'edit'");
    }

    await connectDB();

    const note = await Note.findById(id);
    if (!note) return notFound();
    if (note.ownerId?.toString() !== session.user.id) return forbidden();

    // Look up user by username
    const targetUser = await User.findOne({ username: username.toLowerCase().trim() });
    if (!targetUser) return notFound(`User @${username} not found`);

    // Cannot share with yourself
    if (targetUser._id.toString() === session.user.id) {
      return badRequest("Cannot share a note with yourself");
    }

    const entry = await grantAccess(note._id, {
      userId: targetUser._id,
      permission,
      expiresAt: expiresAt || null,
      source: "direct",
      accessRequestId: null,
    });

    return ok({
      sharedWith: {
        userId: targetUser._id.toString(),
        username: targetUser.username,
        permission: entry.permission,
        source: entry.source || "direct",
        expiresAt: entry.expiresAt,
      },
    });
  } catch (err) {
    console.error("POST /api/notes/[id]/shared-with error:", err);
    return serverError();
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();

    const { id } = await params;
    const body = await request.json();
    const { userId, permission, expiresAt } = body;

    if (!userId) return badRequest("userId required");

    await connectDB();

    const note = await Note.findById(id);
    if (!note) return notFound();
    if (note.ownerId?.toString() !== session.user.id) return forbidden();

    await updateAccess(note._id, userId, { permission, expiresAt });

    return ok();
  } catch (err) {
    if (err.message === "User not in sharedWith") return notFound(err.message);
    console.error("PATCH /api/notes/[id]/shared-with error:", err);
    return serverError();
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();

    const { id } = await params;
    const body = await request.json();
    const { userId } = body;

    if (!userId) return badRequest("userId required");

    await connectDB();

    const note = await Note.findById(id);
    if (!note) return notFound();
    if (note.ownerId?.toString() !== session.user.id) return forbidden();

    await revokeAccess(note._id, userId);

    return ok();
  } catch (err) {
    console.error("DELETE /api/notes/[id]/shared-with error:", err);
    return serverError();
  }
}
