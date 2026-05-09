"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

const TEXT_COLORS = [
  { name: "Default", value: null },
  { name: "Gray", value: "#6b7280" },
  { name: "Brown", value: "#92400e" },
  { name: "Orange", value: "#ea580c" },
  { name: "Yellow", value: "#ca8a04" },
  { name: "Green", value: "#16a34a" },
  { name: "Blue", value: "#2563eb" },
  { name: "Purple", value: "#7c3aed" },
  { name: "Pink", value: "#db2777" },
  { name: "Red", value: "#dc2626" },
];

const HIGHLIGHT_COLORS = [
  { name: "None", value: null },
  { name: "Yellow", value: "#fef08a" },
  { name: "Green", value: "#bbf7d0" },
  { name: "Blue", value: "#bfdbfe" },
  { name: "Purple", value: "#e9d5ff" },
  { name: "Pink", value: "#fbcfe8" },
  { name: "Red", value: "#fecaca" },
  { name: "Orange", value: "#fed7aa" },
  { name: "Gray", value: "#e5e7eb" },
];

/**
 * ColorPicker — React popover with color swatches.
 * Renders via portal to escape toolbar overflow clipping.
 * No window.prompt.
 */
export default function ColorPicker({ editor, type = "textColor", isOpen, onClose, triggerRef }) {
  const menuRef = useRef(null);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const [mounted, setMounted] = useState(false);
  const [portalTarget, setPortalTarget] = useState(null);
  const colors = type === "highlight" ? HIGHLIGHT_COLORS : TEXT_COLORS;

  useEffect(() => {
    setMounted(true);
    setPortalTarget(document.getElementById("modal-root") || document.body);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (isOpen && triggerRef?.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setCoords({ top: rect.bottom + 6, left: rect.left });
    }
  }, [isOpen, triggerRef]);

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
    const handleScroll = () => onClose();
    const timer = setTimeout(() => {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
      window.addEventListener("scroll", handleScroll, true);
    }, 10);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen || !mounted || !portalTarget) return null;

  const applyColor = (color) => {
    if (type === "highlight") {
      if (color) {
        editor.chain().focus().toggleHighlight({ color }).run();
      } else {
        editor.chain().focus().unsetHighlight().run();
      }
    } else {
      if (color) {
        editor.chain().focus().setColor(color).run();
      } else {
        editor.chain().focus().unsetColor().run();
      }
    }
    onClose();
  };

  return createPortal(
    <div
      ref={menuRef}
      className="bg-surface border border-border-default rounded-lg shadow-lg p-2 w-48"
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
      <p className="text-xs font-medium text-text-tertiary mb-2 px-1">
        {type === "highlight" ? "Highlight" : "Text Color"}
      </p>
      <div className="grid grid-cols-5 gap-1">
        {colors.map((c) => (
          <button
            key={c.name}
            onClick={() => applyColor(c.value)}
            className="w-7 h-7 rounded-md border border-border-default hover:scale-110 transition-transform duration-fast flex items-center justify-center cursor-pointer"
          >
            {c.value ? (
              <span
                className="w-5 h-5 rounded"
                /* Dynamic swatch color — must be inline for runtime values. Documented exception. */
                style={{ backgroundColor: c.value }}
              />
            ) : (
              <span className="text-xs text-text-tertiary">✕</span>
            )}
          </button>
        ))}
      </div>
    </div>,
    portalTarget
  );
}

export { TEXT_COLORS, HIGHLIGHT_COLORS };
