"use client";
import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import { debounce } from "lodash";
import { FaLock } from "react-icons/fa";
import styles from "./styles.module.css";
import toast, { Toaster } from "react-hot-toast";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });
import "react-quill-new/dist/quill.snow.css";
import Link from "next/link";

export default function Page() {
  const { slug } = useParams();
  const router = useRouter();

  const [content, setContent] = useState("");
  const [initialContent, setInitialContent] = useState("");
  const [hasLoaded, setHasLoaded] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [password, setPassword] = useState("");
  const [isProtected, setIsProtected] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [saveStatus, setSaveStatus] = useState("Saved");
  const [isSettingPassword, setIsSettingPassword] = useState(false);
  const [isTogglingReadonly, setIsTogglingReadonly] = useState(false);

  const [showReadonlyModal, setShowReadonlyModal] = useState(false);
  const [readonlyPwd, setReadonlyPwd] = useState("");

  const saveNote = useCallback(
    debounce(async (newContent) => {
      if (newContent === initialContent) return;
      try {
        setSaveStatus("Saving...");
        const response = await fetch("/api/note", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug, content: newContent }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Save failed");
        setInitialContent(newContent);
        setSaveStatus("Saved");
      } catch (err) {
        console.error("Failed to save note:", err);
        setSaveStatus("Error");
        toast.error("Failed to save note");
      }
    }, 1000),
    [slug, initialContent]
  );

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const response = await fetch(`/api/note/${slug}`);
        const data = await response.json();

        if (response.status === 401 && data.error === "Password required") {
          router.push(`/login/${slug}`);
          return;
        }

        if (data?.content) {
          setContent(data.content);
          setInitialContent(data.content);
        }
        if (data?.isProtected) setIsProtected(true);
        if (data?.isReadOnly) setIsReadOnly(true);

        setHasLoaded(true);
      } catch (err) {
        console.error("Failed to fetch note:", err);
        toast.error("Failed to load note");
        setHasLoaded(true);
      }
    };

    if (slug) fetchNote();
  }, [slug, router]);

  useEffect(() => {
    const text = content.replace(/<[^>]+>/g, " ").trim();
    setWordCount(text ? text.split(/\s+/).length : 0);
  }, [content]);

  useEffect(() => {
    if (hasLoaded && content && !isReadOnly) saveNote(content);
  }, [content, saveNote, hasLoaded, isReadOnly]);

  const handleLockClick = () => {
    setShowModal(true);
  };

  const handleSetPassword = async () => {
    if (!password.trim()) {
      toast.error("Password cannot be empty");
      return;
    }
    setIsSettingPassword(true);
    try {
      const response = await fetch("/api/note/protect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, password }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Action failed");

      setShowModal(false);
      setPassword("");
      setIsProtected(data.isProtected);

      toast.success(data.message || "Success");
    } catch (err) {
      console.error(err);
      toast.error(err.message);
    } finally {
      setIsSettingPassword(false);
    }
  };

  const handleToggleReadOnly = () => {
    setShowReadonlyModal(true);
  };

  const confirmToggleReadonly = async () => {
    if (!readonlyPwd.trim()) {
      toast.error("Password cannot be empty");
      return;
    }
    setIsTogglingReadonly(true);
    try {
      const endpoint = isReadOnly
        ? "/api/note/makeeditable"
        : "/api/note/makereadonly";

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, password: readonlyPwd }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setIsReadOnly(!isReadOnly);
      setShowReadonlyModal(false);
      setReadonlyPwd("");
      toast.success(
        !isReadOnly ? "Note is now read-only" : "Note is now editable"
      );
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to toggle mode");
    } finally {
      setIsTogglingReadonly(false);
    }
  };

  return (
    <div className={styles.container}>
      <Toaster position="bottom-center" />

      <div className={styles.header}>
        <Link href="/" className={styles.logo}>
          N<b>XO</b>
        </Link>

        <div className={styles.actions}>
          <button
            onClick={handleLockClick}
            className={styles.lockButton}
            style={{
              color: isProtected ? "#ff9f43" : "#999",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              fontSize: "20px",
            }}
          >
            <FaLock />
          </button>

          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={isReadOnly}
              onChange={handleToggleReadOnly}
            />
            <span className={styles.slider}></span>
          </label>
        </div>
      </div>

      <div className={styles.editorContainer}>
        <ReactQuill
          value={content}
          onChange={setContent}
          theme="snow"
          readOnly={isReadOnly}
          placeholder={
            isReadOnly ? "This note is read-only" : "Start typing..."
          }
          className={styles.editor}
        />
      </div>

      <div className={styles.footer}>
        <small>
          <b>Words:</b> {wordCount} &nbsp; | &nbsp;
          <b>Status:</b> {saveStatus}
        </small>
      </div>

      {showModal && (
        <div className={`${styles.modalOverlay} show`}>
          <div className={styles.modalBox}>
            <button
              className={styles.modalClose}
              onClick={() => setShowModal(false)}
            >
              ×
            </button>
            <h3>
              {isProtected ? "Enter current password" : "Set a new password"}
            </h3>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSetPassword()}
            />
            <button
              className={styles.modalButton}
              onClick={handleSetPassword}
              disabled={isSettingPassword}
            >
              {isProtected ? "Remove Password" : "Set Password"}
            </button>
          </div>
        </div>
      )}

      {showReadonlyModal && (
        <div className={`${styles.modalOverlay} show`}>
          <div className={styles.modalBox}>
            <button
              className={styles.modalClose}
              onClick={() => setShowReadonlyModal(false)}
            >
              ×
            </button>
            <h3>Confirm your password</h3>
            <input
              type="password"
              placeholder="Enter password"
              value={readonlyPwd}
              onChange={(e) => setReadonlyPwd(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && confirmToggleReadonly()}
            />
            <button
              className={styles.modalButton}
              onClick={confirmToggleReadonly}
              disabled={isTogglingReadonly}
            >
              Make {isReadOnly ? "Editable" : "Read-Only"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
