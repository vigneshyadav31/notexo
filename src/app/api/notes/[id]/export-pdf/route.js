import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";
import { getUnifiedContent } from "@/lib/notes";
import { tiptapJsonToHtml, generatePdfFromHtml } from "@/lib/pdf-export";
import { canView, resolvePrivateNoteAccess } from "@/lib/permissions";
import { isValidObjectId } from "@/lib/utils/validation";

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
      return NextResponse.json({ message: "Invalid note ID" }, { status: 400 });
    }

    await connectDB();

    const note = await Note.findById(id);
    if (!note) {
      return NextResponse.json({ message: "Note not found" }, { status: 404 });
    }

    // Access control based on namespace
    if (note.namespace === "private") {
      const session = await getServerSession(authOptions);
      const shareToken = request.headers.get("X-Share-Token") || null;
      const access = await resolvePrivateNoteAccess(note, session, shareToken);

      if (!access.allowed) {
        return NextResponse.json({ message: access.reason }, { status: access.status });
      }
      // View or above — allowed to export
    } else {
      // Public note — apply canView
      const viewCheck = canView(note);
      if (!viewCheck.allowed) {
        return NextResponse.json({ message: viewCheck.reason }, { status: viewCheck.status });
      }
    }

    const unifiedContent = getUnifiedContent(note);
    if (!unifiedContent) {
      return NextResponse.json(
        { message: "No content to export" },
        { status: 400 }
      );
    }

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
    return NextResponse.json(
      { message: "PDF export failed" },
      { status: 500 }
    );
  }
}
