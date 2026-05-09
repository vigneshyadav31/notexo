import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";
import { notFound, forbidden } from "@/lib/api/response";

/**
 * withOwner — wraps a route handler that already has a session injected.
 * Fetches the note by params.id, verifies the session user owns it,
 * then injects both session and note into the handler.
 *
 * Must be used AFTER withAuth:
 *   export const DELETE = withAuth(withOwner(async (req, ctx, session, note) => { ... }));
 */
export function withOwner(handler) {
  return async (request, context, session) => {
    const { id } = await context.params;
    await connectDB();
    const note = await Note.findById(id);
    if (!note) return notFound("Note not found");
    if (note.ownerId?.toString() !== session.user.id) return forbidden();
    return handler(request, context, session, note);
  };
}
