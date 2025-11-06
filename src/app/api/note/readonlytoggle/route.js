import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";

export async function POST(request) {
  try {
    const { slug, password, setReadOnly } = await request.json();

    if (!slug) {
      return new Response(JSON.stringify({ error: "Slug is required" }), {
        status: 400,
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

    // If note is protected, require password
    if (note.password) {
      if (!password) {
        return new Response(
          JSON.stringify({ error: "Password required for protected note" }),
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
    }

    // Determine target state
    const targetState =
      typeof setReadOnly === "boolean" ? setReadOnly : !note.isReadOnly;

    note.isReadOnly = targetState;
    await note.save();

    return new Response(
      JSON.stringify({
        message: targetState
          ? "Note is now read-only"
          : "Note is now editable",
        data: { isReadOnly: targetState },
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("POST /api/note/readonlytoggle error:", error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
