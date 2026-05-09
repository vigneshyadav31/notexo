"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Link2, Unlink } from "lucide-react";

/**
 * LinkPopover — Inline URL input popover for inserting/editing links.
 * Renders via portal to escape toolbar overflow clipping.
 * Replaces window.prompt for link input.
 */
export default function LinkPopover({ editor, isOpen, onClose, triggerRef }) {
  const [url, setUrl] = useState("");
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const [mounted, setMounted] = useState(false);
  const [portalTarget, setPortalTarget] = useState(null);
  const menuRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setMounted(true);
    setPortalTarget(document.getElementById("modal-root") || document.body);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (isOpen) {
      const existingHref = editor?.getAttributes("link")?.href || "";
      setUrl(existingHref);
      if (triggerRef?.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        setCoords({ top: rect.bottom + 6, left: rect.left });
      }
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen, editor, triggerRef]);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e) => {
      if (
        menuRef.current && !menuRef.current.contains(e.target) &&
        triggerRef?.current && !triggerRef.current.contains(e.target)
      ) {
        onClose();
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };
    const timer = setTimeout(() => {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }, 10);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen || !mounted || !portalTarget) return null;

  const applyLink = () => {
    if (!url.trim()) {
      editor?.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      let finalUrl = url.trim();
      if (!/^https?:\/\//i.test(finalUrl)) {
        finalUrl = `https://${finalUrl}`;
      }
      editor
        ?.chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: finalUrl })
        .run();
    }
    onClose();
  };

  const removeLink = () => {
    editor?.chain().focus().extendMarkRange("link").unsetLink().run();
    onClose();
  };

  return createPortal(
    <div
      ref={menuRef}
      className="bg-surface border border-border-default rounded-lg shadow-lg p-3 w-72"
      /*
       * Inline style required: popover position uses runtime pixel values
       * from getBoundingClientRect(). Documented exception.
       */
      style={{
        position: "fixed",
        top: coords.top,
        left: coords.left,
        zIndex: 80,
      }}
    >
      <p className="text-xs font-medium text-text-tertiary mb-2">Link URL</p>
      <div className="flex gap-1.5">
        <input
          ref={inputRef}
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              applyLink();
            }
          }}
          placeholder="https://example.com"
          className="flex-1 px-2.5 py-1.5 text-sm bg-subtle border border-border-default rounded-md outline-none focus:border-accent text-text-primary placeholder:text-text-tertiary"
        />
        <button
          onClick={applyLink}
          className="px-2.5 py-1.5 text-xs font-medium bg-primary-btn text-text-inverted rounded-md hover:bg-primary-btn-hover transition-colors duration-fast"
        >
          <Link2 className="w-3.5 h-3.5" />
        </button>
        {editor?.isActive("link") && (
          <button
            onClick={removeLink}
            className="px-2.5 py-1.5 text-xs font-medium text-error bg-error-light rounded-md hover:bg-red-100 transition-colors duration-fast"
          >
            <Unlink className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>,
    portalTarget
  );
}
