"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Reusable Popover component.
 * Anchored to a trigger element, click-outside to close.
 */
export default function Popover({ trigger, isOpen, onClose, children, align = "left" }) {
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        onClose();
      }
    };

    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };

    // Delay to prevent immediate close from the triggering click
    const timer = setTimeout(() => {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }, 10);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  return (
    <div className="relative inline-flex" ref={popoverRef}>
      {trigger}
      {isOpen && (
        <div
          className={`absolute top-full mt-1.5 z-[80] bg-surface border border-border-default rounded-lg shadow-lg ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {children}
        </div>
      )}
    </div>
  );
}
