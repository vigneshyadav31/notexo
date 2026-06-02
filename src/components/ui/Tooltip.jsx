"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useId,
  cloneElement,
  isValidElement,
} from "react";
import { createPortal } from "react-dom";

/**
 * Tooltip — Custom styled tooltip replacing native title attributes.
 * Renders via portal into #modal-root to escape overflow:hidden parents.
 * Usage: <Tooltip content="Bold" shortcut="Ctrl+B"><button>...</button></Tooltip>
 */
export default function Tooltip({ content, children, delay = 400, shortcut }) {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, placement: "bottom" });
  const [portalTarget, setPortalTarget] = useState(null);
  const triggerRef = useRef(null);
  const timeoutRef = useRef(null);
  const tooltipId = useId();

  useEffect(() => {
    setPortalTarget(document.getElementById("modal-root") || document.body);
  }, []);

  const calculatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const gap = 8;
    let placement = "bottom";
    let top = rect.bottom + gap;

    if (rect.top < 60) {
      placement = "bottom";
      top = rect.bottom + gap;
    } else if (rect.bottom + gap + 36 > window.innerHeight) {
      placement = "top";
      top = rect.top - gap;
    }

    let left = rect.left + rect.width / 2;
    if (left < 60) left = 60;
    if (left > window.innerWidth - 60) left = window.innerWidth - 60;

    setCoords({ top, left, placement });
  }, []);

  const show = useCallback(() => {
    timeoutRef.current = setTimeout(() => {
      calculatePosition();
      setVisible(true);
    }, delay);
  }, [delay, calculatePosition]);

  const hide = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setVisible(false);
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  if (!content) return children;

  // Give icon-only triggers an accessible name from the tooltip text, unless the
  // child already provides one. This makes every tooltip-wrapped button readable
  // by screen readers without touching each call site.
  const labelledChild =
    isValidElement(children) &&
    typeof content === "string" &&
    !children.props["aria-label"] &&
    !children.props["aria-labelledby"]
      ? cloneElement(children, { "aria-label": content })
      : children;

  const isTop = coords.placement === "top";

  const tooltipEl =
    visible && portalTarget
      ? createPortal(
          <div
            role="tooltip"
            id={tooltipId}
            /*
             * Inline style required: tooltip uses runtime pixel values from
             * getBoundingClientRect(). Cannot use Tailwind for dynamic positions.
             * Documented exception per project rules.
             */
            style={{
              position: "fixed",
              top: coords.top,
              left: coords.left,
              transform: isTop ? "translate(-50%, -100%)" : "translate(-50%, 0)",
              zIndex: 9999,
              pointerEvents: "none",
            }}
            className="animate-tooltip-fade"
          >
            <div className="relative bg-[#0d0d0d] text-white text-xs font-medium rounded-md px-2.5 py-1.5 whitespace-nowrap shadow-lg flex items-center gap-1.5">
              <span>{content}</span>
              {shortcut && (
                <kbd className="text-[10px] font-mono bg-white/15 rounded px-1 py-0.5 text-white/70">
                  {shortcut}
                </kbd>
              )}
              {/* Arrow */}
              <div
                className={`absolute w-2 h-2 bg-[#0d0d0d] rotate-45 left-1/2 -translate-x-1/2 ${
                  isTop ? "-bottom-1" : "-top-1"
                }`}
              />
            </div>
          </div>,
          portalTarget
        )
      : null;

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        className="inline-flex"
        aria-describedby={visible ? tooltipId : undefined}
      >
        {labelledChild}
      </div>
      {tooltipEl}
    </>
  );
}
