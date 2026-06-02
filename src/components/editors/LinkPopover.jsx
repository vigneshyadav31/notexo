"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Link2, Unlink } from "lucide-react";
import useAnchoredPosition from "./useAnchoredPosition";

/**
 * LinkPopover — Inline URL input popover for inserting/editing links.
 * Renders via portal to escape toolbar overflow clipping.
 * Replaces window.prompt for link input.
 */
export default function LinkPopover({ editor, isOpen, onClose, triggerRef }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  // Keep the popover open while the on-screen keyboard scrolls the page on mobile.
  const { menuRef, portalTarget, style } = useAnchoredPosition({
    isOpen,
    triggerRef,
    onClose,
    closeOnScroll: false,
  });

  useEffect(() => {
    if (isOpen) {
      const existingHref = editor?.getAttributes("link")?.href || "";
      setUrl(existingHref);
      setError("");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen, editor]);

  if (!isOpen || !portalTarget) return null;

  const applyLink = () => {
    if (!url.trim()) {
      editor?.chain().focus().extendMarkRange("link").unsetLink().run();
      onClose();
      return;
    }

    let finalUrl = url.trim();
    // Reject dangerous schemes outright; bare domains default to https://.
    if (/^[a-z][a-z0-9+.-]*:/i.test(finalUrl)) {
      if (!/^(https?:|mailto:)/i.test(finalUrl)) {
        setError("Only http, https, and mailto links are allowed");
        return;
      }
    } else {
      finalUrl = `https://${finalUrl}`;
    }

    editor
      ?.chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: finalUrl })
      .run();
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
       * Inline style required: popover position uses runtime pixel values from
       * useAnchoredPosition (viewport-clamped). Documented exception.
       */
      style={style}
    >
      <p className="text-xs font-medium text-text-tertiary mb-2">Link URL</p>
      <div className="flex gap-1.5">
        <input
          ref={inputRef}
          type="text"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            if (error) setError("");
          }}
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
      {error && (
        <p className="mt-2 text-xs text-error" role="alert">
          {error}
        </p>
      )}
    </div>,
    portalTarget
  );
}
