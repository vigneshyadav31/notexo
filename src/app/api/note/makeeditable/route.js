import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";

export const POST = async (request) => {
  try {
    const { slug, password } = await request.json();

    if (!slug || !password) {
      return new Response(
        JSON.stringify({ error: "Slug and password required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    await connectDB();

    const note = await Note.findOne({ slug });
    if (!note) {
      return new Response(JSON.stringify({ error: "Note not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (!note.password) {
      return new Response(
        JSON.stringify({ error: "This note doesn't have a password set" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const isValid = await note.isPasswordValid(password);
    if (!isValid) {
      return new Response(JSON.stringify({ error: "Invalid password" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (!note.isReadOnly) {
      return new Response(
        JSON.stringify({ message: "Note is already editable" }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    note.isReadOnly = false;
    await note.save();

    return new Response(JSON.stringify({ message: "Note is now editable" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("POST /api/note/makeeditable error:", error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
