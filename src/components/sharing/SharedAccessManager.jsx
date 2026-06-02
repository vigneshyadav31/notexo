"use client";

import { useState, useCallback } from "react";
import { Trash2, Loader2, Clock } from "lucide-react";
import ConfirmAction from "@/components/ui/ConfirmAction";
import Tooltip from "@/components/ui/Tooltip";
import toast from "react-hot-toast";

/**
 * SharedAccessManager — unified component for managing users with access.
 * Used in SharePanel and Dashboard Requests page.
 *
 * @param {string} noteId - The note ID
 * @param {Array} sharedWith - Array of sharedWith entries (with username populated)
 * @param {Function} onUpdate - Called after any mutation to refresh data
 */
export default function SharedAccessManager({
  noteId,
  sharedWith = [],
  onUpdate,
}) {

  if (sharedWith.length === 0) {
    return (
      <p className="text-sm text-text-tertiary text-center py-3">
        No shared users
      </p>
    );
  }

  return (
    <div className="space-y-1.5">
      {sharedWith.map((entry) => (
        <SharedUserRow
          key={entry.userId}
          noteId={noteId}
          entry={entry}
          onUpdate={onUpdate}
        />
      ))}
    </div>
  );
}

function SharedUserRow({ noteId, entry, onUpdate }) {
  const [permission, setPermission] = useState(entry.permission);
  const [editingExpiry, setEditingExpiry] = useState(false);
  const [expiryValue, setExpiryValue] = useState(
    entry.expiresAt
      ? new Date(entry.expiresAt).toISOString().slice(0, 16)
      : ""
  );
  const [updating, setUpdating] = useState(false);

  const handlePermissionToggle = useCallback(async () => {
    const newPerm = permission === "view" ? "edit" : "view";
    const oldPerm = permission;
    setPermission(newPerm); // Optimistic

    try {
      const res = await fetch(`/api/notes/${noteId}/shared-with`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: entry.userId, permission: newPerm }),
      });
      if (res.ok) {
        toast.success(`Permission changed to ${newPerm}`);
        if (onUpdate) onUpdate();
      } else {
        setPermission(oldPerm);
        toast.error("Failed to update permission");
      }
    } catch {
      setPermission(oldPerm);
      toast.error("Network error");
    }
  }, [noteId, entry.userId, permission, onUpdate]);

  const handleExpirySave = useCallback(async () => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/notes/${noteId}/shared-with`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: entry.userId,
          expiresAt: expiryValue ? new Date(expiryValue).toISOString() : null,
        }),
      });
      if (res.ok) {
        toast.success("Expiry updated");
        setEditingExpiry(false);
        if (onUpdate) onUpdate();
      } else {
        toast.error("Failed to update expiry");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setUpdating(false);
    }
  }, [noteId, entry.userId, expiryValue, onUpdate]);

  const handleExpiryClear = useCallback(async () => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/notes/${noteId}/shared-with`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: entry.userId, expiresAt: null }),
      });
      if (res.ok) {
        setExpiryValue("");
        toast.success("Expiry cleared");
        setEditingExpiry(false);
        if (onUpdate) onUpdate();
      } else {
        toast.error("Failed to clear expiry");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setUpdating(false);
    }
  }, [noteId, entry.userId, onUpdate]);

  const handleRevoke = useCallback(async () => {
    try {
      const res = await fetch(`/api/notes/${noteId}/shared-with`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: entry.userId }),
      });
      if (res.ok) {
        toast.success("Access revoked");
        if (onUpdate) onUpdate();
      } else {
        toast.error("Failed to revoke access");
      }
    } catch {
      toast.error("Network error");
    }
  }, [noteId, entry.userId, onUpdate]);



  return (
    <div className="bg-subtle rounded-lg p-3 space-y-2">
      {/* Top row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-full bg-accent-light flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-medium text-accent">
              {(entry.username || "U")[0].toUpperCase()}
            </span>
          </div>
          <span className="text-sm font-medium text-text-primary truncate">
            @{entry.username || "user"}
          </span>
          {entry.source === "approval" ? (
            <span className="flex-shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded bg-accent-light text-accent">
              Approved
            </span>
          ) : (
            <span className="flex-shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded bg-hover text-text-tertiary">
              Direct
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {/* Permission toggle */}
          <Tooltip content="Click to toggle permission">
            <button
              onClick={handlePermissionToggle}
              className={`text-xs font-medium px-2 py-0.5 rounded cursor-pointer transition-colors duration-fast ${
                permission === "edit"
                  ? "bg-accent-light text-accent hover:bg-accent/20"
                  : "bg-hover text-text-secondary hover:bg-muted-bg"
              }`}
            >
              {permission}
            </button>
          </Tooltip>

          {/* Revoke */}
          <Tooltip content="Remove access">
            <ConfirmAction
              onConfirm={handleRevoke}
              className="p-1 rounded-md text-text-tertiary hover:text-error hover:bg-error-light transition-colors duration-fast"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </ConfirmAction>
          </Tooltip>
        </div>
      </div>

      {/* Expiry row */}
      <div className="flex items-center gap-2 text-xs">
        <Clock className="w-3 h-3 text-text-tertiary flex-shrink-0" />
        {editingExpiry ? (
          <div className="flex items-center gap-1.5 flex-1">
            <input
              type="datetime-local"
              value={expiryValue}
              onChange={(e) => setExpiryValue(e.target.value)}
              className="flex-1 px-2 py-1 text-xs bg-surface border border-border-default rounded-md outline-none focus:border-accent text-text-primary"
            />
            <button
              onClick={handleExpirySave}
              disabled={updating}
              className="px-2 py-1 text-xs font-medium bg-primary-btn text-text-inverted rounded-md hover:bg-primary-btn-hover transition-colors disabled:opacity-50"
            >
              {updating ? <Loader2 className="w-3 h-3 animate-spin" /> : "Save"}
            </button>
            <button
              onClick={handleExpiryClear}
              disabled={updating}
              className="px-2 py-1 text-xs font-medium text-warning hover:text-text-primary transition-colors disabled:opacity-50"
            >
              Clear
            </button>
            <button
              onClick={() => setEditingExpiry(false)}
              className="px-2 py-1 text-xs text-text-tertiary hover:text-text-primary"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setEditingExpiry(true)}
            className="text-text-secondary hover:text-text-primary transition-colors"
          >
            {entry.expiresAt
              ? `Expires ${new Date(entry.expiresAt).toLocaleDateString()}`
              : "No expiry"}
          </button>
        )}
      </div>
    </div>
  );
}
