/**
 * SECURITY AUDIT — 2026-05-08
 *
 * Access control functions for both public and private notes.
 * All access decisions are made server-side. Zero trust of client state.
 *
 * Public Note Modes:
 *   Mode 1: Open (no password, not read-only) — anyone can view/write/settings
 *   Mode 2: Read-only, no password — anyone can view, nobody writes, anyone changes settings
 *   Mode 3: Password, not read-only — nobody can do anything without password
 *   Mode 4: Password + read-only — anyone views, nobody writes/settings without password
 *
 * Private Note Hierarchy:
 *   1. Session required (401)
 *   2. Owner → full access
 *   3. Share token → view or edit (no settings)
 *   4. sharedWith entry → view or edit (no settings)
 *   5. Denied (403)
 */

import { connectDB } from "./mongodb";
import Note from "@/models/note";
import ShareLink from "@/models/ShareLink";

// ─── Public Note Guards ──────────────────────────────────────────────

/**
 * Can a public note be viewed without a password?
 * Mode 1 (open): YES
 * Mode 2 (read-only): YES
 * Mode 3 (password only): NO — password required
 * Mode 4 (password + read-only): YES — read-only is public-facing
 */
export function canView(note) {
  if (note.passwordHash && !note.isReadOnly) {
    return { allowed: false, reason: "Password required to view this note", status: 403 };
  }
  return { allowed: true };
}

/**
 * Can content be written to a public note?
 * Blocked if read-only OR if password is set.
 */
export function canWriteContent(note) {
  if (note.isReadOnly) {
    return { allowed: false, reason: "This note is read-only", status: 403 };
  }
  if (note.passwordHash) {
    return { allowed: false, reason: "Password required", status: 403 };
  }
  return { allowed: true };
}

/**
 * Can settings be changed on a public note?
 * Blocked only if password is set — password must be entered first (which destroys it).
 */
export function canChangeSettings(note) {
  if (note.passwordHash) {
    return { allowed: false, reason: "Enter the password first to change settings", status: 403 };
  }
  return { allowed: true };
}

// ─── Private Note Access Resolution ──────────────────────────────────

/**
 * Resolve access level for a private note request.
 *
 * @param {Object} note - Mongoose note document
 * @param {Object|null} session - NextAuth session
 * @param {string|null} shareToken - Token from X-Share-Token header
 * @returns {Promise<{ allowed: boolean, permission: "none"|"view"|"edit"|"owner", reason?: string, status?: number }>}
 */
export async function resolvePrivateNoteAccess(note, session, shareToken) {
  // Step 1: Must be authenticated
  if (!session?.user?.id) {
    return { allowed: false, permission: "none", reason: "Authentication required", status: 401 };
  }

  // Step 2: Owner check
  if (note.ownerId && note.ownerId.toString() === session.user.id) {
    return { allowed: true, permission: "owner" };
  }

  // Step 3: Share token check
  if (shareToken) {
    const link = await ShareLink.findOne({ token: shareToken });
    if (link) {
      if (link.isRevoked) {
        return { allowed: false, permission: "none", reason: "This link has been revoked", status: 410 };
      }
      if (link.expiresAt && link.expiresAt < new Date()) {
        return { allowed: false, permission: "none", reason: "This link has expired", status: 410 };
      }
      if (link.noteId.toString() !== note._id.toString()) {
        return { allowed: false, permission: "none", reason: "Invalid token for this note", status: 403 };
      }
      return { allowed: true, permission: link.permission };
    }
    // Token not found — fall through to sharedWith check
  }

  // Step 4: sharedWith check
  const entry = note.sharedWith?.find(
    (s) => s.userId && s.userId.toString() === session.user.id
  );
  if (entry) {
    if (entry.expiresAt && entry.expiresAt < new Date()) {
      // Fire-and-forget cleanup — do not await, do not block the request
      import("@/lib/services/accessService")
        .then(({ cleanExpiredAccess }) => cleanExpiredAccess(note._id))
        .catch(console.error);
      return { allowed: false, permission: "none", reason: "Your access to this note has expired", status: 403 };
    }
    return { allowed: true, permission: entry.permission };
  }

  // Step 5: Denied
  return { allowed: false, permission: "none", reason: "You do not have access to this note", status: 403 };
}

// ─── Legacy Compat — resolveNoteAccess (used by page components) ────

/**
 * resolveNoteAccess — used by server page components for initial page render.
 * This is a convenience wrapper; API routes should use the specific guards above.
 */
export async function resolveNoteAccess({
  slug,
  namespace = "public",
  userId = null,
  token = null,
}) {
  await connectDB();

  // 1. Fetch note
  const note = await Note.findOne({ slug, namespace });
  if (!note) {
    return { error: "NOT_FOUND", status: 404 };
  }

  // 2. Check expiry
  if (note.expiresAt && new Date(note.expiresAt) < new Date()) {
    return { error: "EXPIRED", status: 410, note };
  }

  // 3. Token-based access (private notes via share links)
  if (token) {
    const shareLink = await ShareLink.findOne({ token });
    if (
      !shareLink ||
      shareLink.isRevoked ||
      (shareLink.expiresAt && new Date(shareLink.expiresAt) < new Date())
    ) {
      return { error: "LINK_INVALID", status: 410 };
    }
    if (shareLink.noteId.toString() !== note._id.toString()) {
      return { error: "LINK_INVALID", status: 410 };
    }
    return {
      note,
      access: "share_link",
      permission: shareLink.permission,
    };
  }

  // 4. Public namespace — apply public note mode logic
  if (namespace === "public") {
    const viewCheck = canView(note);
    if (!viewCheck.allowed) {
      return { error: "PASSWORD_REQUIRED", status: 401, note: { slug: note.slug, namespace: note.namespace } };
    }
    return {
      note,
      access: "public",
      permission: note.isReadOnly ? "view" : "edit",
    };
  }

  // 5. Owner check
  if (userId && note.ownerId && userId === note.ownerId.toString()) {
    return {
      note,
      access: "owner",
      permission: "edit",
    };
  }

  // 6. Shared-with check (ACL)
  if (userId && note.sharedWith && note.sharedWith.length > 0) {
    const entry = note.sharedWith.find(
      (s) => s.userId && s.userId.toString() === userId
    );
    if (entry) {
      if (entry.expiresAt && new Date(entry.expiresAt) < new Date()) {
        // Fire-and-forget cleanup
        import("@/lib/services/accessService")
          .then(({ revokeAccess }) => revokeAccess(note._id, userId))
          .catch(console.error);
        return { error: "DENIED", status: 403 };
      }
      return {
        note,
        access: "shared",
        permission: entry.permission,
      };
    }
  }

  // 7. Check if note is made publicly visible (for private namespace)
  if (namespace === "private" && note.visibility === "public") {
    return {
      note,
      access: "public",
      permission: note.isReadOnly ? "view" : "edit",
    };
  }

  // Denied
  return { error: "DENIED", status: 403 };
}
