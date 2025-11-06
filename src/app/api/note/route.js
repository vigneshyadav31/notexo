// src/app/api/note/route.js
import { NextResponse } from "next/server";
import { saveNoteContent } from "@/lib/notes";

/**
 * POST /api/note
 * body: { slug, content }
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { slug, content } = body || {};

    if (!slug || typeof slug !== "string") {
      return new NextResponse(JSON.stringify({ success: false, message: "Invalid slug" }), { status: 400, headers: { "Content-Type": "application/json" } });
    }

    if (content !== undefined && typeof content !== "string") {
      return new NextResponse(JSON.stringify({ success: false, message: "Invalid content" }), { status: 400, headers: { "Content-Type": "application/json" } });
    }

    const note = await saveNoteContent({ slug, content });

    return new NextResponse(JSON.stringify({ success: true, message: "Saved", data: { slug: note.slug, updatedAt: note.updatedAt } }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    // handle known codes from notes helpers
    if (err && err.code === "PROTECTED") {
      return new NextResponse(JSON.stringify({ success: false, message: "Note is protected" }), { status: 401, headers: { "Content-Type": "application/json" } });
    }
    if (err && err.code === "READONLY") {
      return new NextResponse(JSON.stringify({ success: false, message: "Note is read-only" }), { status: 403, headers: { "Content-Type": "application/json" } });
    }

    console.error("Save note error:", err);
    return new NextResponse(JSON.stringify({ success: false, message: "Server error" }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
}
