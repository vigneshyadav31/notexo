"use client";

import { useState } from "react";

/**
 * Inline confirmation component replacing window.confirm.
 * Renders a button that, when clicked, shows "Are you sure? [Yes] [No]".
 */
export default function ConfirmAction({
  onConfirm,
  children,
  confirmText = "Yes",
  cancelText = "No",
  className = "",
  confirmingClassName = "",
}) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className={`inline-flex items-center gap-1.5 ${confirmingClassName}`}>
        <span className="text-xs text-text-secondary whitespace-nowrap">Sure?</span>
        <button
          onClick={() => {
            onConfirm();
            setConfirming(false);
          }}
          className="px-2 py-1 text-xs font-medium text-error bg-error-light rounded-md hover:bg-red-100 transition-colors duration-fast"
        >
          {confirmText}
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="px-2 py-1 text-xs font-medium text-text-secondary bg-subtle rounded-md hover:bg-hover transition-colors duration-fast"
        >
          {cancelText}
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className={className}
    >
      {children}
    </button>
  );
}
