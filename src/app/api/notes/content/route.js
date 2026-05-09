import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";
import { getUnifiedContent } from "@/lib/notes";
import { canView } from "@/lib/permissions";
import { isValidSlug } from "@/lib/utils/validation";
import { ok, badRequest, forbidden, notFound, serverError } from "@/lib/api/response";

/**
 * GET /api/notes/content?slug=[slug]&namespace=[namespace]
 * Returns note content for a public note.
 * Applies canView() — blocks Mode 3 (password-only) notes.
 */

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");
    const namespace = searchParams.get("namespace") || "public";

    if (!slug) return badRequest("slug is required");
    if (!isValidSlug(slug)) return badRequest("Invalid slug format");

    // Only allow public notes via this route
    if (namespace !== "public") return badRequest("Only public notes supported");

    await connectDB();

    const note = await Note.findOne({ slug: slug.toLowerCase(), namespace: "public" });
    if (!note) return notFound("Note not found");

    // Apply canView guard — blocks Mode 3 (password, not read-only)
    const viewCheck = canView(note);
    if (!viewCheck.allowed) {
      return forbidden(viewCheck.reason);
    }

    const content = getUnifiedContent(note);

    return ok({ content });
  } catch (err) {
    console.error("GET /api/notes/content error:", err);
    return serverError();
  }
}
