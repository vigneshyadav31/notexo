"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import useAnchoredPosition from "./useAnchoredPosition";

export default function TableSizePicker({
  editor,
  isOpen,
  onClose,
  triggerRef,
}) {
  const [hovered, setHovered] = useState({ rows: 0, cols: 0 });
  const { menuRef: pickerRef, portalTarget, style } = useAnchoredPosition({
    isOpen,
    triggerRef,
    onClose,
    gap: 8,
  });

  if (!isOpen || !portalTarget) return null;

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
      /*
       * Inline style required: popover position uses runtime pixel values from
       * useAnchoredPosition (viewport-clamped). Documented exception.
       */
      style={style}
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
    portalTarget
  );
}