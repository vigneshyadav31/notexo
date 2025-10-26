import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";

export const POST = async (request) => {
    const { slug, content, password } = await request.json();
    await connectDB();

    let note = await Note.findOne({ slug });
    if(note?.isProtected){
        return new Response(JSON.stringify({ error: "Cannot modify a protected note without proper authentication" }), {
            headers: { "Content-Type": "application/json" },
        });
    }
    if(note?.isReadOnly){
        return new Response(JSON.stringify({ error: "Cannot modify a read-only note" }), {
            headers: { "Content-Type": "application/json" },
        });
    }
    if (note) {
        note.content = content;
    } else {
        note = new Note({
            slug,
            content,
        });
    } 
    await note.save();

    return new Response(JSON.stringify({ message: "Note saved successfully" }), {
        headers: { "Content-Type": "application/json" },
    });
};