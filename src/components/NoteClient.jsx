// src/components/NoteClient.jsx
"use client";
import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { debounce } from "lodash";
import toast from "react-hot-toast";
import { AiOutlineCopy } from "react-icons/ai";
import Link from "next/link";
import styles from "./styles.module.css";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });
import "react-quill-new/dist/quill.snow.css";

import ProtectModal from "./ProtectModal";
import ReadOnlyModal from "./ReadOnlyModal";

import {
  AiOutlineLock,
  AiOutlineUnlock,
  AiOutlineEdit,
  AiOutlineEye,
  AiOutlineHome,
} from "react-icons/ai";

/**
 * initialData: { slug, content, isProtected, isReadOnly }
 */
export default function NoteClient({ initialData }) {
  const { slug } = initialData;
  const [content, setContent] = useState(initialData.content || "");
  const [isProtected, setIsProtected] = useState(!!initialData.isProtected);
  const [isReadOnly, setIsReadOnly] = useState(!!initialData.isReadOnly);
  const [saving, setSaving] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [visits, setVisits] = useState(initialData.visits || 0);

  const [showProtectModal, setShowProtectModal] = useState(false);
  const [showReadOnlyModal, setShowReadOnlyModal] = useState(false);

  // debounced save
  const debouncedSave = useRef(
    debounce(async (nextContent) => {
      try {
        setSaving(true);
        const res = await fetch("/api/note", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug, content: nextContent }),
        });
        const data = await res.json();

        if (!res.ok) {
          if (res.status === 401) {
            setIsProtected(true);
            toast.error("Unauthorized. Note is now protected.");
          } else if (res.status === 403) {
            setIsReadOnly(true);
            toast.error("Forbidden. Note is now read-only.");
          } else {
            toast.error(data?.message || "Save failed");
          }
        } else {
          // toast.success("Saved successfully", { id: "save-status" });
        }
      } catch (err) {
        console.error("Save error:", err);
        toast.error("Network error while saving");
      } finally {
        setSaving(false);
      }
    }, 1200)
  ).current;

  useEffect(() => {
    return () => {
      debouncedSave.cancel();
    };
  }, [debouncedSave]);

  useEffect(() => {
    const text = content
      ?.replace(/<[^>]+>/g, " ") // remove HTML tags
      .replace(/\s+/g, " ") // collapse spaces
      .trim();
    const count = text ? text.split(" ").length : 0;
    setWordCount(count);
  }, [content]);

  const handleChange = (value) => {
    setContent(value);

    if (!isReadOnly && !isProtected) {
      toast.dismiss();
      // toast.loading("Saving...", { id: "save-status" });
      debouncedSave(value);
    } else {
      if (isProtected) {
        toast.dismiss();
        toast("Unlock the note to save changes.", {
          id: "save-status",
          icon: "🔒",
        });
      } else if (isReadOnly) {
        toast.dismiss();
        toast("This note is read-only.", { id: "save-status", icon: "👁️" });
      }
    }
  };

  function onProtectedChange(newState) {
    setIsProtected(!!newState);
    // toast.success(newState ? "Note protected" : "Note unlocked");
  }

  function onReadOnlyChange(newState) {
    setIsReadOnly(!!newState);
    // toast.success(newState ?"Note is now read-only" : "Note is now editable");
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          {slug}
          <button
            onClick={() => {
              navigator.clipboard
                .writeText(`notexo.in/${slug}`)
                .then(() => toast.success("Copied to clipboard!"))
                .catch(() => toast.error("Failed to copy"));
            }}
            className={styles.copyButton}
            title="Copy slug"
          >
            <AiOutlineCopy size={18} />
          </button>
        </h1>

        {/* Icon toolbar */}
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          {/* Lock / Unlock */}
          <button
            className={styles.iconButton}
            onClick={() => setShowProtectModal(true)}
            title={isProtected ? "Unlock / Change Protection" : "Protect Note"}
          >
            {isProtected ? (
              <AiOutlineLock size={22} color="#f87171" />
            ) : (
              <AiOutlineUnlock size={22} color="#22c55e" />
            )}
          </button>

          {/* Read-only / Editable */}
          <button
            className={styles.iconButton}
            onClick={() => setShowReadOnlyModal(true)}
            title={isReadOnly ? "Make Editable" : "Make Read-only"}
          >
            {isReadOnly ? (
              <AiOutlineEye size={22} color="#3b82f6" />
            ) : (
              <AiOutlineEdit size={22} color="#eab308" />
            )}
          </button>

          {/* Home */}
          <Link href="/" title="Go Home" className={styles.iconButton}>
            <AiOutlineHome size={22} color="#64748b" />
          </Link>
        </div>
      </div>

      <div className={styles.editor}>
        <ReactQuill
          value={content}
          onChange={handleChange}
          readOnly={isReadOnly}
        />
      </div>

      <div className={styles.footer}>
        <div>
          <span style={{ marginLeft: 0, color: "#6b7280" }}>Page Visits: <strong>{visits}</strong> |</span>
          <span style={{ color: "#6b7280" }}> Words: <strong>{wordCount}</strong> |</span>
          {saving ? (
            <span style={{ color: "#f59e0b" }}> Saving...</span>
          ) : (
            <span style={{ color: "#10b981" }}> Saved</span>
          )}
        </div>
      </div>

      {showProtectModal && (
        <ProtectModal
          slug={slug}
          isProtected={isProtected}
          onProtectedChange={onProtectedChange}
          onReadOnlyChange={onReadOnlyChange}
          onClose={() => setShowProtectModal(false)}
        />
      )}

      {showReadOnlyModal && (
        <ReadOnlyModal
          slug={slug}
          currentReadOnly={isReadOnly}
          isProtected={isProtected}
          onChange={onReadOnlyChange}
          onClose={() => setShowReadOnlyModal(false)}
        />
      )}
    </div>
  );
}
