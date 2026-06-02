import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";

/**
 * Get note by slug and namespace.
 */
export async function getNoteBySlugAndNamespace(slug, namespace = "public") {
  await connectDB();
  return Note.findOne({ slug, namespace });
}

/**
 * Get the unified content from a note.
 */
export function getUnifiedContent(note) {
  if (!note) return null;
  return note.content || null;
}
