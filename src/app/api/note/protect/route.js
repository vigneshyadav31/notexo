import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";

export const POST = async (request) => {
  try {
    const { slug, password } = await request.json();
    await connectDB();

    if (!slug) {
      return new Response(
        JSON.stringify({ error: "Slug is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const note = await Note.findOne({ slug });
    if (!note) {
      return new Response(
        JSON.stringify({ error: "Note not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    if (!note.password || note.password.trim() === "") {
      if (!password) {
        return new Response(
          JSON.stringify({ error: "Password is required" }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }

      note.password = password;
      note.isProtected = true;
      await note.save();

      return new Response(
        JSON.stringify({ message: "Password set successfully", isProtected: true }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    const isValid = await note.isPasswordValid(password);
    if (!isValid) {
      return new Response(
        JSON.stringify({ error: "Invalid password" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    note.password = "";
    note.isProtected = false;
    note.isReadOnly = false;
    await note.save();

    return new Response(
      JSON.stringify({ message: "Password removed successfully", isProtected: false }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Error in /api/note/protect:", err);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};
