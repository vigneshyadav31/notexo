/**
 * Shared Access Service
 * All access management logic lives here — never duplicated in route handlers.
 */

import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";
import AccessRequest from "@/models/AccessRequest";
import User from "@/models/User";

/**
 * Grant or update access for a user on a note.
 * Creates or updates a sharedWith entry (upsert behaviour on the array element).
 */
export async function grantAccess(noteId, { userId, permission, expiresAt = null, source = "direct", accessRequestId = null }) {
  const note = await Note.findById(noteId);
  if (!note) throw new Error("Note not found");

  const existingIdx = note.sharedWith.findIndex(
    (s) => s.userId?.toString() === userId.toString()
  );

  if (existingIdx >= 0) {
    // Update existing entry. Preserve an existing "approval" source/link unless a
    // new approval explicitly supplies one — re-sharing should not silently drop
    // the audit trail back to "direct".
    note.sharedWith[existingIdx].permission = permission;
    note.sharedWith[existingIdx].expiresAt = expiresAt ? new Date(expiresAt) : null;
    if (accessRequestId) {
      note.sharedWith[existingIdx].source = source;
      note.sharedWith[existingIdx].accessRequestId = accessRequestId;
    } else if (!note.sharedWith[existingIdx].accessRequestId) {
      note.sharedWith[existingIdx].source = source;
    }
  } else {
    // Add new entry
    note.sharedWith.push({
      userId,
      permission,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      source,
      accessRequestId,
    });
  }

  await note.save();
  return note.sharedWith.find((s) => s.userId?.toString() === userId.toString());
}

/**
 * Update permission or expiry for an existing sharedWith entry.
 * Syncs linked AccessRequest if accessRequestId is set.
 */
export async function updateAccess(noteId, userId, { permission, expiresAt } = {}) {
  const note = await Note.findById(noteId);
  if (!note) throw new Error("Note not found");

  const entry = note.sharedWith.find(
    (s) => s.userId?.toString() === userId.toString()
  );
  if (!entry) throw new Error("User not in sharedWith");

  if (permission && ["view", "edit"].includes(permission)) {
    entry.permission = permission;
  }
  if (expiresAt !== undefined) {
    entry.expiresAt = expiresAt ? new Date(expiresAt) : null;
  }

  await note.save();

  // Sync linked AccessRequest if one exists
  if (entry.accessRequestId) {
    await AccessRequest.findByIdAndUpdate(entry.accessRequestId, {
      resolvedPermission: entry.permission,
      resolvedExpiry: entry.expiresAt,
    });
  }

  return entry;
}

/**
 * Revoke access: removes the sharedWith entry ($pull).
 * Hard-deletes linked AccessRequest if accessRequestId is set.
 */
export async function revokeAccess(noteId, userId) {
  await connectDB();

  const note = await Note.findById(noteId);
  if (!note) throw new Error("Note not found");

  const entry = note.sharedWith.find(
    (s) => s.userId?.toString() === userId.toString()
  );

  if (!entry) return;

  const accessRequestId = entry.accessRequestId;

  // Use atomic $pull for reliable removal — convert to ObjectId for match
  const objectId = typeof userId === "string" ? new mongoose.Types.ObjectId(userId) : userId;
  await Note.findByIdAndUpdate(noteId, {
    $pull: { sharedWith: { userId: objectId } },
  });

  // Hard-delete linked AccessRequest if it exists
  if (accessRequestId) {
    await AccessRequest.findByIdAndDelete(accessRequestId);
  }
}

/**
 * Clean up all expired sharedWith entries for a given note.
 * Uses atomic $pull to remove expired entries and hard-deletes linked AccessRequests.
 */
export async function cleanExpiredAccess(noteId) {
  await connectDB();

  const note = await Note.findById(noteId);
  if (!note) return;

  const now = new Date();
  const expired = note.sharedWith.filter(
    (s) => s.expiresAt && new Date(s.expiresAt) < now
  );

  if (expired.length === 0) return;

  // Collect accessRequestIds to hard-delete
  const arIds = expired
    .filter((s) => s.accessRequestId)
    .map((s) => s.accessRequestId);

  // Atomic $pull all expired entries
  await Note.findByIdAndUpdate(noteId, {
    $pull: {
      sharedWith: {
        expiresAt: { $ne: null, $lt: now },
      },
    },
  });

  // Hard-delete linked AccessRequests
  if (arIds.length > 0) {
    await AccessRequest.deleteMany({ _id: { $in: arIds } });
  }
}

/**
 * Get all notes a userId has been granted access to (for "Shared with me").
 * Cleans up expired entries from DB and returns only active access.
 */
export async function getSharedWithMe(userId) {
  await connectDB();

  const notes = await Note.find({
    "sharedWith.userId": userId,
  })
    .select("slug ownerId sharedWith")
    .populate("ownerId", "username")
    .lean();

  const results = [];
  const cleanupPromises = [];

  for (const note of notes) {
    const entry = note.sharedWith.find(
      (s) => s.userId?.toString() === userId.toString()
    );
    if (!entry) continue;

    // If expired, schedule cleanup and skip
    if (entry.expiresAt && new Date(entry.expiresAt) < new Date()) {
      cleanupPromises.push(cleanExpiredAccess(note._id));
      continue;
    }

    results.push({
      noteId: note._id.toString(),
      slug: note.slug,
      ownerId: note.ownerId?._id?.toString() || null,
      ownerUsername: note.ownerId?.username || "unknown",
      permission: entry.permission,
      source: entry.source || "direct",
      expiresAt: entry.expiresAt || null,
    });
  }

  // Fire all cleanup in parallel — don't block the response
  if (cleanupPromises.length > 0) {
    Promise.all(cleanupPromises).catch(console.error);
  }

  return results;
}
