import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";

export async function POST(request, routeContext) {
  const { slug } = await routeContext.params;
  const { password } = await request.json();

  if (!slug) {
    return new Response(JSON.stringify({ error: "Slug required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!password) {
    return new Response(JSON.stringify({ error: "Password required" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  await connectDB();
  const note = await Note.findOne({ slug });

  if (!note) {
    return new Response(JSON.stringify({ error: "Note not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  const isValid = await note.isPasswordValid(password);
  if (!isValid) {
    return new Response(JSON.stringify({ error: "Invalid password" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  note.isProtected = false;
  note.isReadOnly = false;
  note.password = "";
  await note.save();
  
  return new Response(
    JSON.stringify({ content: note.content }),
    { headers: { "Content-Type": "application/json" } }
  );
}
