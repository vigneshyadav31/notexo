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
 * Only reads the unified `content` field — legacy fields removed.
 */
export function getUnifiedContent(note) {
  if (!note) return null;
  return note.content || null;
}

/**
 * Create or update a public note (upsert on first save).
 */
export async function upsertPublicNote(slug, data = {}) {
  await connectDB();
  const note = await Note.findOneAndUpdate(
    { slug, namespace: "public" },
    {
      $setOnInsert: { slug, namespace: "public" },
      ...data,
    },
    { upsert: true, new: true, runValidators: true }
  );
  return note;
}

/**
 * Save unified editor content for a note.
 */
export async function saveContent(noteId, content) {
  await connectDB();
  return Note.findByIdAndUpdate(
    noteId,
    { content },
    { new: true }
  );
}

/**
 * Create a private note for an authenticated user.
 */
export async function createPrivateNote(slug, ownerId) {
  await connectDB();
  const note = new Note({
    slug,
    namespace: "private",
    ownerId,
    visibility: "private",
  });
  return note.save();
}

/**
 * Get all notes owned by a user.
 */
export async function getUserNotes(userId) {
  await connectDB();
  return Note.find({ ownerId: userId }).sort({ updatedAt: -1 }).lean();
}

/**
 * Update note settings (visibility, readOnly, password, expiry).
 */
export async function updateNoteSettings(noteId, settings) {
  await connectDB();
  return Note.findByIdAndUpdate(noteId, settings, { new: true });
}

/**
 * Delete a note by ID.
 */
export async function deleteNote(noteId) {
  await connectDB();
  return Note.findByIdAndDelete(noteId);
}
