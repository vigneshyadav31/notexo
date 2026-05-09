"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function TableSizePicker({
  editor,
  isOpen,
  onClose,
  triggerRef,
}) {
  const pickerRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const [hovered, setHovered] = useState({ rows: 0, cols: 0 });

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (!isOpen || !triggerRef?.current) return;

    const rect = triggerRef.current.getBoundingClientRect();

    setCoords({
      top: rect.bottom + 8,
      left: rect.left,
    });
  }, [isOpen, triggerRef]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e) => {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(e.target) &&
        triggerRef?.current &&
        !triggerRef.current.contains(e.target)
      ) {
        onClose();
      }
    };

    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen || !mounted) return null;

  const insertTable = (rows, cols) => {
    editor
      .chain()
      .focus()
      .insertTable({
        rows,
        cols,
        withHeaderRow: true,
      })
      .run();

    onClose();
  };

  const GRID_SIZE = 8;

  return createPortal(
    <div
      ref={pickerRef}
      className="bg-surface border border-border-default rounded-lg shadow-xl p-3"
      style={{
        position: "fixed",
        top: coords.top,
        left: coords.left,
        zIndex: 100,
      }}
    >
      <div
        className="grid gap-1"
        style={{
          gridTemplateColumns: `repeat(${GRID_SIZE}, 20px)`,
        }}
      >
        {Array.from({ length: GRID_SIZE }).map((_, rowIndex) =>
          Array.from({ length: GRID_SIZE }).map((_, colIndex) => {
            const active =
              rowIndex < hovered.rows && colIndex < hovered.cols;

            return (
              <button
                key={`${rowIndex}-${colIndex}`}
                type="button"
                onMouseEnter={() =>
                  setHovered({
                    rows: rowIndex + 1,
                    cols: colIndex + 1,
                  })
                }
                onClick={() =>
                  insertTable(rowIndex + 1, colIndex + 1)
                }
                className={`w-5 h-5 border rounded-sm transition-colors duration-fast ${
                  active
                    ? "bg-accent border-accent"
                    : "border-border-default hover:border-accent"
                }`}
              />
            );
          })
        )}
      </div>

      <div className="mt-3 text-xs text-text-secondary text-center">
        {hovered.rows > 0 && hovered.cols > 0
          ? `${hovered.rows} × ${hovered.cols}`
          : "Select table size"}
      </div>
    </div>,
    document.getElementById("modal-root") || document.body
  );
}