import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";
import { ok, badRequest, unauthorized, forbidden, notFound, serverError } from "@/lib/api/response";

/**
 * PATCH /api/notes/[id]/shared-with
 * Body: { userId, permission?: "view"|"edit", expiresAt?: ISO string | null }
 *
 * DELETE /api/notes/[id]/shared-with
 * Body: { userId }
 */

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

    const sharedEntry = note.sharedWith.find(
      (s) => s.userId?.toString() === userId
    );
    if (!sharedEntry) return notFound("User not in sharedWith");

    if (permission && ["view", "edit"].includes(permission)) {
      sharedEntry.permission = permission;
    }

    if (expiresAt !== undefined) {
      sharedEntry.expiresAt = expiresAt ? new Date(expiresAt) : null;
    }

    await note.save();
    return ok();
  } catch (err) {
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

    note.sharedWith = note.sharedWith.filter(
      (s) => s.userId?.toString() !== userId
    );
    await note.save();

    return ok();
  } catch (err) {
    console.error("DELETE /api/notes/[id]/shared-with error:", err);
    return serverError();
  }
}
