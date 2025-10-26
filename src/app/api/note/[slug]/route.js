import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";

export async function GET(request, routeContext) {
  const { slug } = await routeContext.params;
  console.log("Received slug:", slug);

  await connectDB();

  if (!slug) {
    return new Response(JSON.stringify({ error: "Slug required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const note = await Note.findOne({ slug });

  if (!note) {
    const newNote = new Note({ slug });
    await newNote.save();
    return new Response(JSON.stringify({ content: "" }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  if (note.isReadOnly) {
    return new Response(
      JSON.stringify({
        content: note.content,
        isReadOnly: note.isReadOnly,
        hasPassword: note.hasPassword,
        isProtected: true,
      }),
      {
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  if (note.isProtected) {
    const pw = request.headers.get("x-note-password") || "";
    const isValid = await note.isPasswordValid?.(pw);
    if (!isValid) {
      return new Response(JSON.stringify({ error: "Password required" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  return new Response(
    JSON.stringify({
      content: note.content,
      isReadOnly: note.isReadOnly,
      isProtected: note.isProtected,
    }),
    {
      headers: { "Content-Type": "application/json" },
    }
  );
}
