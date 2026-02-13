// src/lib/notes.js
import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";

/**
 * getNoteBySlug
 * @param {string} slug
 * @param {boolean} createIfMissing
 * @returns Note document or null
 */
export async function getNoteBySlug(slug, createIfMissing = true) {
  if (!slug) return null;
  await connectDB();
  let note = await Note.findOne({ slug });
  if (!note && createIfMissing) {
    note = new Note({
      slug,
      content: "",
      isProtected: false,
      isReadOnly: false,
    });
    // await note.save();
  }
  if (note.isProtected && !note.isReadOnly) {
    return {
      slug: note.slug,
      isProtected: note.isProtected,
      isReadOnly: note.isReadOnly,
      content: "",
    };
  }
  note.visits += 1;
  await note.save();
  return note;
}

/**
 * saveNoteContent - updates note content if allowed
 */
export async function saveNoteContent({ slug, content }) {
  if (!slug) throw new Error("slug required");
  await connectDB();
  let note = await Note.findOne({ slug });
  if (note?.isProtected && !note?.isReadOnly) {
    const err = new Error("Note is protected");
    err.code = "PROTECTED";
    throw err;
  }
  if (note?.isReadOnly) {
    const err = new Error("Note is read-only");
    err.code = "READONLY";
    throw err;
  }

  if (note) {
    note.content = content;
    await note.save();
    return note;
  } else {
    note = new Note({ slug, content });
    await note.save();
    return note;
  }
}

/**
 * protectNote - sets password and flags
 * payload: { slug, password, isReadOnly }
 */
export async function protectNote({ slug, password, isReadOnly = false }) {
  if (!slug) throw new Error("slug required");
  if (!password || String(password).trim().length < 1) {
    const err = new Error("Password required");
    err.code = "PASSWORD_REQUIRED";
    throw err;
  }
  await connectDB();
  let note = await Note.findOne({ slug });
  if (!note) {
    note = new Note({ slug });
  }
  note.password = password;
  note.isProtected = true;
  note.isReadOnly = !!isReadOnly;
  await note.save();
  return note;
}


export async function verifyPassword(slug, enteredPassword) {
  if (!slug) return false;
  await connectDB();
  const note = await Note.findOne({ slug });
  if (!note || !note.password) return false;
  return note.isPasswordValid(enteredPassword);
}


export async function removeProtection(slug) {
  if (!slug) throw new Error("slug required");
  await connectDB();
  const note = await Note.findOne({ slug });
  if (!note) throw new Error("Note not found");
  note.isProtected = false;
  note.password = "";
  
  await note.save();
  return note;
}
