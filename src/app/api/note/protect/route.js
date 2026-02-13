// src/app/api/note/protect/route.js
import { NextResponse } from "next/server";
import { protectNote, getNoteBySlug } from "@/lib/notes";

/**
 * POST /api/note/protect
 * body: { slug, password, isReadOnly }
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { slug, password, isReadOnly } = body || {};

    if (!slug || typeof slug !== "string") {
      return new NextResponse(JSON.stringify({ success: false, message: "Invalid slug" }), { status: 400, headers: { "Content-Type": "application/json" } });
    }

    if (!password || typeof password !== "string") {
      return new NextResponse(JSON.stringify({ success: false, message: "Password required" }), { status: 400, headers: { "Content-Type": "application/json" } });
    }

    // optional: validate note exists
    // await getNoteBySlug(slug, true);
    const note = await protectNote({ slug, password, isReadOnly: !!isReadOnly });

    return new NextResponse(JSON.stringify({ success: true, message: "Protected", data: { slug: note.slug } }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Protect note error:", err);
    return new NextResponse(JSON.stringify({ success: false, message: "Server error" }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
}
