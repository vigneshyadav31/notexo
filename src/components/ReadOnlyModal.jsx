// src/components/ReadOnlyModal.jsx
"use client";
import React, { useState } from "react";
import toast from "react-hot-toast";

/**
 * Props:
 * - slug
 * - currentReadOnly (boolean)
 * - isProtected (boolean)
 * - onChange(newReadOnly)
 * - onClose()
 *
 * Behavior:
 * - If note is protected: requires password to toggle.
 * - If not protected: toggles directly.
 */
export default function ReadOnlyModal({ slug, currentReadOnly, isProtected, onChange, onClose }) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const target = !currentReadOnly; 

  async function handleToggle(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const body = { slug, setReadOnly: !!target };
      if (isProtected) {
        if (!password || password.trim().length === 0) {
          toast.error("Password required for protected note");
          setLoading(false);
          return;
        }
        body.password = password;
      }
      const res = await fetch("/api/note/readonlytoggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) toast.error("Invalid password");
        else toast.error(data?.message || "Failed to update");
      } else {
        toast.success(target ? "Note is now read-only" : "Note is now editable");
        onChange(!!data?.data?.isReadOnly);
        onClose?.();
      }
    } catch (err) {
      console.error("Readonly toggle error:", err);
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modalBackdrop">
      <div className="modalCard">
        <h3>{target ? "Make note Read-only" : "Make note Editable"}</h3>
        <p>
          {target
            ? "This will make the note publicly viewable but not editable."
            : "This will make the note editable again."}
        </p>

        <form onSubmit={handleToggle}>
          {isProtected && (
            <div style={{ marginTop: 10, marginBottom: 10 }}>
              <input
                type="password"
                placeholder="Password to authorize"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: "100%", padding: 8 }}
                required
              />
            </div>
          )}

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
            <button type="button" onClick={() => onClose?.()} disabled={loading} style={{ padding: "6px 12px" }}>
              Cancel
            </button>
            <button type="submit" disabled={loading} style={{ padding: "6px 12px" }}>
              {loading ? "Please wait..." : target ? "Make Read-only" : "Make Editable"}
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
