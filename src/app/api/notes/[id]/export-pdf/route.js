import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";
import User from "@/models/User";
import { getUnifiedContent } from "@/lib/notes";
import { tiptapJsonToHtml, generatePdfFromHtml } from "@/lib/pdf-export";
import { canView, resolvePrivateNoteAccess } from "@/lib/permissions";
import { isValidObjectId } from "@/lib/utils/validation";
import { isPro } from "@/lib/utils/planGating";
import {
  badRequest,
  unauthorized,
  upgradeRequired,
  notFound,
  serverError,
} from "@/lib/api/response";

/**
 * GET /api/notes/[id]/export-pdf — generate PDF from unified editor content
 *
 * Access control:
 *   Public notes: canView() check
 *   Private notes: resolvePrivateNoteAccess() — view or above required
 */

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!isValidObjectId(id)) {
      return badRequest("Invalid note ID");
    }

    const session = await getServerSession(authOptions);
    if (!session) return unauthorized("PDF export requires login");

    await connectDB();

    const user = await User.findById(session.user.id)
      .select("plan planType planExpiresAt")
      .lean();
    if (!isPro(user)) {
      return upgradeRequired("PDF export is a Pro feature.", {
        feature: "pdf_export",
      });
    }

    const note = await Note.findById(id);
    if (!note) return notFound("Note not found");

    // Access control based on namespace
    if (note.namespace === "private") {
      const shareToken = request.headers.get("X-Share-Token") || null;
      const access = await resolvePrivateNoteAccess(note, session, shareToken);

      if (!access.allowed) return access.status === 401 ? unauthorized(access.reason) : badRequest(access.reason);
      // View or above — allowed to export
    } else {
      // Public note — apply canView
      const viewCheck = canView(note);
      if (!viewCheck.allowed) return badRequest(viewCheck.reason);
    }

    const unifiedContent = getUnifiedContent(note);
    if (!unifiedContent) return badRequest("No content to export");

    const html = tiptapJsonToHtml(unifiedContent);
    const pdfBuffer = await generatePdfFromHtml(html, note.slug);

    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${note.slug || "note"}.pdf"`,
      },
    });
  } catch (err) {
    console.error("PDF export error:", err);
    return serverError("PDF export failed");
  }
}
