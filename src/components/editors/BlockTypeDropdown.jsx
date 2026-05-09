"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

const PORTAL_ROOT_ID = "modal-root";
import { ChevronDown } from "lucide-react";

const BLOCK_TYPES = [
  { label: "Paragraph", value: "paragraph" },
  { label: "Heading 1", value: "heading-1" },
  { label: "Heading 2", value: "heading-2" },
  { label: "Heading 3", value: "heading-3" },
  { label: "Heading 4", value: "heading-4" },
  { label: "Heading 5", value: "heading-5" },
  { label: "Heading 6", value: "heading-6" },
  { label: "Code Block", value: "codeBlock" },
  { label: "Blockquote", value: "blockquote" },
];

function getCurrentBlockType(editor) {
  if (!editor) return "paragraph";
  for (let level = 1; level <= 6; level++) {
    if (editor.isActive("heading", { level })) return `heading-${level}`;
  }
  if (editor.isActive("codeBlock")) return "codeBlock";
  if (editor.isActive("blockquote")) return "blockquote";
  return "paragraph";
}

function getLabel(value) {
  return BLOCK_TYPES.find((bt) => bt.value === value)?.label || "Paragraph";
}

/**
 * BlockTypeDropdown — Dropdown for switching block types.
 * Renders via React portal to escape toolbar overflow clipping.
 */
export default function BlockTypeDropdown({ editor }) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const [mounted, setMounted] = useState(false);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const currentType = getCurrentBlockType(editor);

  const [portalTarget, setPortalTarget] = useState(null);

  useEffect(() => {
    setMounted(true);
    setPortalTarget(
      document.getElementById(PORTAL_ROOT_ID) || document.body
    );
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(e.target) &&
        menuRef.current &&
        !menuRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    const handleScroll = () => setOpen(false);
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
  }, [open]);

  const handleToggle = () => {
    if (!open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setCoords({ top: rect.bottom + 4, left: rect.left });
    }
    setOpen(!open);
  };

  const applyBlockType = (value) => {
    if (!editor) return;
    const chain = editor.chain().focus();
    if (value === "paragraph") {
      chain.setParagraph().run();
    } else if (value.startsWith("heading-")) {
      const level = parseInt(value.split("-")[1]);
      chain.toggleHeading({ level }).run();
    } else if (value === "codeBlock") {
      chain.toggleCodeBlock().run();
    } else if (value === "blockquote") {
      chain.toggleBlockquote().run();
    }
    setOpen(false);
  };

  const dropdownMenu =
    open && mounted && portalTarget
      ? createPortal(
          <>
            {/* Invisible overlay to catch outside clicks */}
            <div
              className="fixed inset-0 z-[79]"
              onClick={() => setOpen(false)}
            />
            <div
              ref={menuRef}
              className="bg-surface border border-border-default rounded-lg shadow-lg py-1 w-44"
              /*
               * Inline style required: dropdown position uses runtime pixel values
               * from getBoundingClientRect(). Documented exception.
               */
              style={{
                position: "fixed",
                top: coords.top,
                left: coords.left,
                zIndex: 80,
              }}
            >
              {BLOCK_TYPES.map((bt) => (
                <button
                  key={bt.value}
                  onClick={() => applyBlockType(bt.value)}
                  className={`w-full text-left px-3 py-1.5 text-sm cursor-pointer transition-colors duration-fast ${
                    currentType === bt.value
                      ? "bg-accent-light text-accent font-medium"
                      : "text-text-primary hover:bg-hover"
                  }`}
                >
                  {bt.label}
                </button>
              ))}
            </div>
          </>,
          portalTarget
        )
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        onClick={handleToggle}
        className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-text-secondary rounded-md hover:bg-hover cursor-pointer transition-colors duration-fast min-w-[90px] justify-between"
      >
        <span className="truncate">{getLabel(currentType)}</span>
        <ChevronDown className="w-3 h-3 flex-shrink-0" />
      </button>
      {dropdownMenu}
    </>
  );
}
