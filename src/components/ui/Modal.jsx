"use client";

import { useEffect, useRef, useState, useId } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

/**
 * Reusable Modal component.
 * Centered on desktop, bottom sheet on mobile.
 * Renders via portal into #modal-root to avoid DOM conflicts with
 * ProseMirror/Tiptap editor tree (prevents insertBefore errors).
 * No window.prompt, no window.alert, no window.confirm.
 *
 * Accessible: role="dialog" + aria-modal, labelled by its title, focus moves in
 * on open and returns to the trigger on close, Escape + Tab focus trap.
 */
export default function Modal({ isOpen, onClose, title, children }) {
  const overlayRef = useRef(null);
  const dialogRef = useRef(null);
  const previouslyFocused = useRef(null);
  const [portalTarget, setPortalTarget] = useState(null);
  const titleId = useId();

  // Get portal target after mount — never access document at module level (SSR guard)
  useEffect(() => {
    setPortalTarget(document.getElementById("modal-root") || document.body);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    previouslyFocused.current = document.activeElement;

    const getFocusable = () =>
      dialogRef.current
        ? Array.from(
            dialogRef.current.querySelectorAll(
              'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
            )
          )
        : [];

    const handleKey = (e) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab") {
        const focusable = getFocusable();
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    // Move focus into the dialog.
    const focusTimer = setTimeout(() => {
      const focusable = getFocusable();
      (focusable[0] || dialogRef.current)?.focus();
    }, 0);

    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
      // Restore focus to whatever opened the modal.
      if (previouslyFocused.current instanceof HTMLElement) {
        previouslyFocused.current.focus();
      }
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
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="w-full md:w-auto md:min-w-[380px] md:max-w-[480px] bg-surface rounded-t-2xl md:rounded-xl border border-border-default shadow-xl max-h-[85vh] overflow-y-auto outline-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-default">
          <h3 id={titleId} className="text-sm font-semibold text-text-primary">
            {title}
          </h3>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1 rounded-md hover:bg-hover transition-colors duration-fast text-text-tertiary hover:text-text-primary"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        {/* Body */}
        <div className="px-5 py-4">{children}</div>
      </div>
    </div>,
    portalTarget
  );
}
