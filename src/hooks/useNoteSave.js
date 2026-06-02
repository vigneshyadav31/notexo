import { useCallback, useRef } from "react";
import toast from "react-hot-toast";
import { AUTOSAVE_DELAY_MS } from "@/lib/constants";

/**
 * useNoteSave — debounced note save hook.
 * Handles both public (upsert by slug) and private (update by noteId) notes.
 * Components call save(content) — this hook manages all fetch logic.
 *
 * @param {object} opts
 * @param {string} opts.slug
 * @param {string} opts.namespace - "public" | "private"
 * @param {string|null} opts.noteId
 * @param {function} opts.onSaveStatus - called with "saving" | "saved" | "error"
 * @param {function} [opts.onNoteIdChange] - called with new noteId on first save
 */
export function useNoteSave({ slug, namespace, noteId, onSaveStatus, onNoteIdChange }) {
  const saveTimer = useRef(null);
  const lastSavedRef = useRef(null);
  const latestNoteId = useRef(noteId);

  // Keep ref in sync with prop
  latestNoteId.current = noteId;

  const save = useCallback(
    (content) => {
      const contentHash = JSON.stringify(content);
      if (contentHash === lastSavedRef.current) {
        onSaveStatus?.("saved");
        return;
      }

      if (saveTimer.current) clearTimeout(saveTimer.current);

      onSaveStatus?.("saving");

      saveTimer.current = setTimeout(async () => {
        try {
          const body =
            namespace === "public"
              ? { slug, namespace: "public", content }
              : { slug, namespace: "private", content, noteId: latestNoteId.current };

          const res = await fetch("/api/notes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });

          if (res.status === 429) {
            const data = await res.json().catch(() => ({}));
            toast.error(data.message || "Too many requests. Please wait a moment.");
            onSaveStatus?.("error");
            return;
          }

          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.message || "Save failed");
          }

          const data = await res.json();

          if (data.noteId && !latestNoteId.current) {
            latestNoteId.current = data.noteId;
          lastSavedRef.current = contentHash;
            onNoteIdChange?.(data.noteId);
          }

          onSaveStatus?.("saved");
        } catch (err) {
          console.error("useNoteSave error:", err);
          onSaveStatus?.("error");
          toast.error("Failed to save note");
        }
      }, AUTOSAVE_DELAY_MS);
    },
    [slug, namespace, onSaveStatus, onNoteIdChange]
  );

  return { save };
}
