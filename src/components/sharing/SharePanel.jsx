"use client";

import { useState, useEffect, useCallback } from "react";
import {
  X,
  Globe,
  Lock,
  UserPlus,
  Share2,
  Loader2,
  ChevronDown,
  Trash2,
} from "lucide-react";
import AnonymousLinkManager from "./AnonymousLinkManager";
import AccessRequestList from "./AccessRequestList";
import Tooltip from "@/components/ui/Tooltip";
import ConfirmAction from "@/components/ui/ConfirmAction";
import toast from "react-hot-toast";

export default function SharePanel({ noteId, slug, username, isOpen, onClose }) {
  const [visibility, setVisibility] = useState("private");
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [sharedWith, setSharedWith] = useState([]);
  const [loading, setLoading] = useState(false);
  const [shareUsername, setShareUsername] = useState("");
  const [sharePermission, setSharePermission] = useState("view");
  const [shareExpiry, setShareExpiry] = useState("");
  const [addingUser, setAddingUser] = useState(false);

  const fetchNoteSettings = useCallback(async () => {
    if (!noteId) return;
    try {
      const res = await fetch(`/api/notes?noteId=${noteId}&settings=true`);
      if (res.ok) {
        const data = await res.json();
        setVisibility(data.note?.visibility || "private");
        setIsReadOnly(data.note?.isReadOnly || false);
        setSharedWith(data.note?.sharedWith || []);
      }
    } catch {
      /* silent */
    }
  }, [noteId]);

  useEffect(() => {
    if (isOpen && noteId) {
      fetchNoteSettings();
    }
  }, [isOpen, noteId, fetchNoteSettings]);

  const updateVisibility = async (newVisibility) => {
    setLoading(true);
    try {
      const res = await fetch("/api/notes/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, namespace: "private", visibility: newVisibility }),
      });
      if (res.ok) {
        setVisibility(newVisibility);
        toast.success(
          newVisibility === "public"
            ? "Note is now public"
            : "Note is now private"
        );
      } else {
        toast.error("Failed to update visibility");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  const toggleReadOnly = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/notes/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          namespace: "private",
          isReadOnly: !isReadOnly,
        }),
      });
      if (res.ok) {
        setIsReadOnly(!isReadOnly);
        toast.success(isReadOnly ? "Note is now editable" : "Note is now view-only");
      } else {
        toast.error("Failed to update");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  const addSharedUser = async () => {
    if (!shareUsername.trim()) {
      toast.error("Enter a username");
      return;
    }
    setAddingUser(true);
    try {
      const res = await fetch("/api/notes/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          namespace: "private",
          addSharedUser: {
            username: shareUsername.trim().toLowerCase(),
            permission: sharePermission,
            expiresAt: shareExpiry ? new Date(shareExpiry).toISOString() : null,
          },
        }),
      });
      if (res.ok) {
        toast.success(`Shared with @${shareUsername.trim()}`);
        setShareUsername("");
        setShareExpiry("");
        fetchNoteSettings();
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to share");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setAddingUser(false);
    }
  };

  const removeSharedUser = async (userId) => {
    try {
      const res = await fetch(`/api/notes/${noteId}/shared-with`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (res.ok) {
        toast.success("Access revoked");
        fetchNoteSettings();
      } else {
        toast.error("Failed to revoke");
      }
    } catch {
      toast.error("Network error");
    }
  };

  const updateSharedUserPermission = async (userId, currentPerm) => {
    const newPerm = currentPerm === "view" ? "edit" : "view";
    // Optimistic update
    setSharedWith((prev) =>
      prev.map((s) =>
        s.userId === userId ? { ...s, permission: newPerm } : s
      )
    );
    try {
      const res = await fetch(`/api/notes/${noteId}/shared-with`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, permission: newPerm }),
      });
      if (res.ok) {
        toast.success(`Permission changed to ${newPerm}`);
      } else {
        setSharedWith((prev) =>
          prev.map((s) =>
            s.userId === userId ? { ...s, permission: currentPerm } : s
          )
        );
        toast.error("Failed to update");
      }
    } catch {
      setSharedWith((prev) =>
        prev.map((s) =>
          s.userId === userId ? { ...s, permission: currentPerm } : s
        )
      );
      toast.error("Network error");
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:bg-transparent md:backdrop-blur-none"
        onClick={onClose}
      />

      {/* Panel — slide from right on desktop, bottom sheet on mobile */}
      <div className="fixed z-50 inset-x-0 bottom-0 md:inset-y-0 md:left-auto md:right-0 md:w-[420px] bg-surface border-t md:border-t-0 md:border-l border-border-default shadow-xl rounded-t-2xl md:rounded-none overflow-y-auto max-h-[85vh] md:max-h-full animate-[slideUp_0.3s_ease-out] md:animate-[slideRight_0.3s_ease-out]">
        {/* Mobile drag indicator */}
        <div className="md:hidden flex justify-center pt-2 pb-1">
          <div className="w-10 h-1 rounded-full bg-muted-bg" />
        </div>
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 border-b border-border-default bg-surface/95 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <Share2 className="w-4.5 h-4.5 text-text-primary" />
            <h2 className="text-base font-semibold text-text-primary">
              Share
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-hover transition-colors duration-fast text-text-tertiary hover:text-text-primary"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Visibility Section */}
          <section>
            <h3 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-3">
              Visibility
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => updateVisibility("private")}
                disabled={loading}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors duration-fast ${
                  visibility === "private"
                    ? "border-accent bg-accent-light text-accent"
                    : "border-border-default bg-subtle text-text-secondary hover:bg-hover"
                }`}
              >
                <Lock className="w-4 h-4" />
                Private
              </button>
              <button
                onClick={() => updateVisibility("public")}
                disabled={loading}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors duration-fast ${
                  visibility === "public"
                    ? "border-accent bg-accent-light text-accent"
                    : "border-border-default bg-subtle text-text-secondary hover:bg-hover"
                }`}
              >
                <Globe className="w-4 h-4" />
                Public
              </button>
            </div>

            {visibility === "public" && (
              <div className="mt-3 flex items-center justify-between px-3 py-2.5 bg-subtle rounded-lg border border-border-default">
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    View only
                  </p>
                  <p className="text-xs text-text-tertiary">
                    Public visitors can only view
                  </p>
                </div>
                <button
                  onClick={toggleReadOnly}
                  disabled={loading}
                  className={`relative w-10 h-6 rounded-full transition-colors duration-fast ${
                    isReadOnly ? "bg-accent" : "bg-muted-bg"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-surface rounded-full shadow transition-transform duration-fast ${
                      isReadOnly ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            )}
          </section>

          {/* Share with Users */}
          <section>
            <h3 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-3">
              Share with people
            </h3>
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={shareUsername}
                  onChange={(e) => setShareUsername(e.target.value)}
                  placeholder="Username"
                  className="flex-1 px-3 py-2 text-sm bg-subtle border border-border-default rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-focus-ring text-text-primary placeholder:text-text-tertiary"
                />
                <div className="relative">
                  <select
                    value={sharePermission}
                    onChange={(e) => setSharePermission(e.target.value)}
                    className="appearance-none pl-3 pr-8 py-2 text-sm bg-subtle border border-border-default rounded-lg outline-none focus:border-accent text-text-primary cursor-pointer"
                  >
                    <option value="view">View</option>
                    <option value="edit">Edit</option>
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-tertiary pointer-events-none" />
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="datetime-local"
                  value={shareExpiry}
                  onChange={(e) => setShareExpiry(e.target.value)}
                  className="flex-1 px-3 py-2 text-sm bg-subtle border border-border-default rounded-lg outline-none focus:border-accent text-text-primary"
                  placeholder="Expiry (optional)"
                />
                <button
                  onClick={addSharedUser}
                  disabled={addingUser}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50"
                >
                  {addingUser ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <UserPlus className="w-4 h-4" />
                  )}
                  Add
                </button>
              </div>
            </div>

            {/* Shared users list */}
            {sharedWith.length > 0 && (
              <div className="mt-3 space-y-1">
                {sharedWith.map((entry) => (
                  <div
                    key={entry.userId}
                    className="flex items-center justify-between px-3 py-2 bg-subtle rounded-lg"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-6 h-6 rounded-full bg-accent-light flex items-center justify-center">
                        <span className="text-xs font-medium text-accent">
                          {(entry.username || "U")[0].toUpperCase()}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-text-primary truncate">
                        @{entry.username || "user"}
                      </span>
                      <Tooltip content="Click to toggle permission">
                        <button
                          onClick={() =>
                            updateSharedUserPermission(
                              entry.userId,
                              entry.permission
                            )
                          }
                          className={`text-xs font-medium px-1.5 py-0.5 rounded cursor-pointer transition-colors duration-fast ${
                            entry.permission === "edit"
                              ? "bg-accent-light text-accent hover:bg-accent/20"
                              : "bg-hover text-text-secondary hover:bg-muted-bg"
                          }`}
                        >
                          {entry.permission}
                        </button>
                      </Tooltip>
                    </div>
                    <Tooltip content="Remove access">
                      <ConfirmAction
                        onConfirm={() => removeSharedUser(entry.userId)}
                        className="p-1 rounded-md text-text-tertiary hover:text-error hover:bg-error-light transition-colors duration-fast"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </ConfirmAction>
                    </Tooltip>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Anonymous Links */}
          <section>
            <h3 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-3">
              Anonymous links
            </h3>
            <AnonymousLinkManager noteId={noteId} />
          </section>

          {/* Access Requests */}
          <section>
            <h3 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-3">
              Access requests
            </h3>
            <AccessRequestList noteId={noteId} />
          </section>
        </div>
      </div>
    </>
  );
}
