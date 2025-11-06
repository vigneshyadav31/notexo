// src/components/ProtectModal.jsx
"use client";
import React, { useState } from "react";
import toast from "react-hot-toast";

/**
 * Props:
 * - slug: string
 * - isProtected: boolean
 * - onProtectedChange(newState) -> callback to update parent state
 *
 * Behavior:
 * - If the note is currently NOT protected: modal allows setting a password and optional isReadOnly (checkbox).
 * - If the note IS protected: modal allows unlocking (enter password) which calls unlock endpoint.
 *
 * This component reuses /api/note/protect and /api/note/unlock/:slug
 */
export default function ProtectModal({ slug, isProtected, onProtectedChange, onReadOnlyChange, onClose }) {
  const [password, setPassword] = useState("");
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleProtect(e) {
    e.preventDefault();
    if (!password || password.trim().length === 0) {
      toast.error("Password required");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/note/protect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, password, isReadOnly }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.message || "Failed to protect");
      } else {
        toast.success("Protected");
        isReadOnly&&toast.success("Note is now read-only");
        onProtectedChange(true);
        onReadOnlyChange(!!isReadOnly);
        onClose?.();
      }
    } catch (err) {
      console.error("Protect error:", err);
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  }

  async function handleUnlock(e) {
    e.preventDefault();
    if (!password || password.trim().length === 0) {
      toast.error("Password required");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/note/unlock/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) toast.error("Invalid password");
        else if (res.status === 429) {
          const retry = res.headers.get("Retry-After");
          toast.error(`Too many attempts. Retry after ${retry || "a while"}.`);
        } else {
          toast.error(data?.message || "Failed to unlock");
        }
      } else {
        toast.success("Unlocked");
        onProtectedChange(false);
        onClose?.();
      }
    } catch (err) {
      console.error("Unlock error:", err);
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modalBackdrop">
      <div className="modalCard">
        <h3>{isProtected ? "Unlock Note" : "Protect Note"}</h3>

        <form onSubmit={isProtected ? handleUnlock : handleProtect}>
          <div style={{ marginBottom: 8 }}>
            <input
              type="password"
              placeholder={isProtected ? "Enter password to unlock" : "Set a password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: "100%", padding: 8 }}
              required
            />
          </div>

          {!isProtected && (
            <div style={{ marginBottom: 10 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input type="checkbox" checked={isReadOnly} onChange={(e) => setIsReadOnly(e.target.checked)} />
                Make note public read-only (anyone can view)
              </label>
            </div>
          )}

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button type="button" onClick={() => onClose?.()} disabled={loading} style={{ padding: "6px 12px" }}>
              Cancel
            </button>
            <button type="submit" disabled={loading} style={{ padding: "6px 12px" }}>
              {loading ? "Please wait..." : isProtected ? "Unlock" : "Protect"}
            </button>
          </div>
        </form>
      </div>

      <style jsx>{`
        .modalBackdrop {
          position: fixed;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0, 0, 0, 0.45);
          z-index: 9999;
        }
        .modalCard {
          width: 420px;
          background: var(--surface, #1a1a1a);
          color: var(--text, #e6e6e6);
          border-radius: 12px;
          padding: 18px;
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.5);
        }
        input[type="password"] {
          background: var(--bg, #0f0f0f);
          color: var(--text, #e6e6e6);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 6px;
        }
        button {
          background: var(--accent, #50ca59);
          color: #000;
          border: none;
          border-radius: 8px;
          cursor: pointer;
        }
        button[disabled] {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}
