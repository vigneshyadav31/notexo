import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";
import bcrypt from "bcryptjs";
import { canChangeSettings } from "@/lib/permissions";
import { isValidSlug, isValidPermission } from "@/lib/utils/validation";
import { ok, badRequest, unauthorized, forbidden, notFound, serverError } from "@/lib/api/response";

/**
 * PATCH /api/notes/settings — update note settings
 * Body: { slug, namespace, isReadOnly?, password?, removePassword?, expiresAt?, visibility?, addSharedUser? }
 *
 * Public notes: canChangeSettings() guard — blocked when password is set
 * Private notes: only the owner can modify settings
 */

export async function PATCH(request) {
  try {
    const body = await request.json();
    const {
      slug,
      namespace = "public",
      isReadOnly,
      password,
      removePassword,
      expiresAt,
      visibility,
      addSharedUser,
    } = body;

    if (!slug || typeof slug !== "string") return badRequest("Slug required");
    if (!isValidSlug(slug)) return badRequest("Invalid slug format");

    await connectDB();

    const note = await Note.findOne({ slug: slug.toLowerCase(), namespace });
    if (!note) return notFound("Note not found");

    // Private notes require ownership verification
    if (namespace === "private") {
      const session = await getServerSession(authOptions);
      if (!session) return unauthorized();
      if (!note.ownerId || note.ownerId.toString() !== session.user.id) {
        return forbidden("You do not own this note");
      }
    }

    // Public notes: apply canChangeSettings guard
    if (namespace === "public") {
      const settingsCheck = canChangeSettings(note);
      if (!settingsCheck.allowed) {
        return forbidden(settingsCheck.reason);
      }
    }

    if (typeof isReadOnly === "boolean") {
      note.isReadOnly = isReadOnly;
    }

    if (password && typeof password === "string") {
      note.passwordHash = await bcrypt.hash(password, 10);
    }

    if (removePassword) {
      note.passwordHash = null;
    }

    if (expiresAt) {
      const expiry = new Date(expiresAt);
      if (isNaN(expiry.getTime())) return badRequest("Invalid expiry date");
      note.expiresAt = expiry;
    }

    if (visibility && ["public", "private"].includes(visibility)) {
      note.visibility = visibility;
    }

    // Add a shared user (private notes via SharePanel)
    if (addSharedUser) {
      // addSharedUser requires ownership
      const session = await getServerSession(authOptions);
      if (!session) return unauthorized();
      if (!note.ownerId || note.ownerId.toString() !== session.user.id) {
        return forbidden("Only the owner can share this note");
      }

      const { username, permission = "view", expiresAt: sharedExpiry } = addSharedUser;
      if (!username) return badRequest("username required for addSharedUser");
      if (!isValidPermission(permission)) return badRequest("permission must be 'view' or 'edit'");

      const User = (await import("@/models/User")).default;
      const targetUser = await User.findOne({ username: username.toLowerCase() });
      if (!targetUser) return notFound(`User @${username} not found`);

      const existing = note.sharedWith.find(
        (s) => s.userId?.toString() === targetUser._id.toString()
      );
      if (existing) {
        existing.permission = permission;
        existing.expiresAt = sharedExpiry ? new Date(sharedExpiry) : null;
      } else {
        note.sharedWith.push({
          userId: targetUser._id,
          permission,
          expiresAt: sharedExpiry ? new Date(sharedExpiry) : null,
        });
      }
    }

    await note.save();
    return ok();
  } catch (err) {
    console.error("PATCH /api/notes/settings error:", err);
    return serverError();
  }
}
