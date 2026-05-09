"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

/**
 * Reusable Modal component.
 * Centered on desktop, bottom sheet on mobile.
 * Renders via portal into #modal-root to avoid DOM conflicts with
 * ProseMirror/Tiptap editor tree (prevents insertBefore errors).
 * No window.prompt, no window.alert, no window.confirm.
 */
export default function Modal({ isOpen, onClose, title, children }) {
  const overlayRef = useRef(null);
  const [portalTarget, setPortalTarget] = useState(null);

  // Get portal target after mount — never access document at module level (SSR guard)
  useEffect(() => {
    setPortalTarget(document.getElementById("modal-root") || document.body);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen || !portalTarget) return null;

  return createPortal(
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] flex items-end md:items-center justify-center bottom-sheet-overlay"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div className="w-full md:w-auto md:min-w-[380px] md:max-w-[480px] bg-surface rounded-t-2xl md:rounded-xl border border-border-default shadow-xl max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-default">
          <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-hover transition-colors duration-fast text-text-tertiary hover:text-text-primary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {/* Body */}
        <div className="px-5 py-4">{children}</div>
      </div>
    </div>,
    portalTarget
  );
}
