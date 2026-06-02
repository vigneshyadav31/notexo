"use client";

import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
} from "react";

const VIEWPORT_MARGIN = 8;

/**
 * useAnchoredPosition — viewport-aware positioning for portal popovers.
 *
 * Measures the rendered popover and clamps it fully inside the viewport so it is
 * never clipped on small screens:
 *   - horizontally anchored to the trigger, then clamped into [margin, vw-margin]
 *   - vertically placed below the trigger, flipping above when there's more room
 *   - constrained with max-width / max-height (scrolls internally if too tall)
 *
 * Also centralises the shared outside-click / Escape / scroll close behaviour so
 * every picker behaves consistently.
 *
 * @returns {{ menuRef, portalTarget, style, ready }}
 */
export default function useAnchoredPosition({
  isOpen,
  triggerRef,
  onClose,
  gap = 6,
  align = "left",
  closeOnScroll = true,
}) {
  const menuRef = useRef(null);
  const [portalTarget, setPortalTarget] = useState(null);
  const [position, setPosition] = useState(null); // { top, left, maxHeight }

  // Resolve the portal target once mounted (client only).
  useEffect(() => {
    if (typeof document === "undefined") return;
    setPortalTarget(document.getElementById("modal-root") || document.body);
  }, []);

  const compute = useCallback(() => {
    const trigger = triggerRef?.current;
    const menu = menuRef.current;
    if (!trigger || !menu) return;

    const t = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Measured size — reflects any max-width clamp already applied via style.
    const menuW = menu.offsetWidth;
    const menuH = menu.offsetHeight;

    // Horizontal: anchor to trigger edge, then clamp into the viewport.
    let left = align === "right" ? t.right - menuW : t.left;
    const maxLeft = Math.max(VIEWPORT_MARGIN, vw - VIEWPORT_MARGIN - menuW);
    left = Math.min(Math.max(VIEWPORT_MARGIN, left), maxLeft);

    // Vertical: prefer below, flip above when it fits better.
    const spaceBelow = vh - t.bottom - gap;
    const spaceAbove = t.top - gap;
    let top;
    let maxHeight;
    if (menuH <= spaceBelow || spaceBelow >= spaceAbove) {
      top = t.bottom + gap;
      maxHeight = vh - top - VIEWPORT_MARGIN;
    } else {
      maxHeight = spaceAbove - VIEWPORT_MARGIN;
      top = Math.max(VIEWPORT_MARGIN, t.top - gap - Math.min(menuH, maxHeight));
    }

    setPosition({ top, left, maxHeight: Math.max(120, Math.round(maxHeight)) });
  }, [triggerRef, align, gap]);

  // Position in the layout phase (before paint) to avoid any flash of mis-placed UI.
  useLayoutEffect(() => {
    if (!isOpen || !portalTarget) {
      setPosition(null);
      return;
    }
    compute();
  }, [isOpen, portalTarget, compute]);

  // Re-clamp on viewport changes (rotation, mobile keyboard, resize).
  useEffect(() => {
    if (!isOpen) return;
    const onResize = () => compute();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [isOpen, compute]);

  // Outside-click / touch / Escape / scroll close.
  useEffect(() => {
    if (!isOpen) return;

    const handlePointer = (e) => {
      const menu = menuRef.current;
      const trigger = triggerRef?.current;
      if (
        menu &&
        !menu.contains(e.target) &&
        (!trigger || !trigger.contains(e.target))
      ) {
        onClose?.();
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    const handleScroll = () => {
      if (closeOnScroll) onClose?.();
    };

    // Delay so the click that opened the popover doesn't immediately close it.
    const timer = setTimeout(() => {
      document.addEventListener("mousedown", handlePointer);
      document.addEventListener("touchstart", handlePointer);
      document.addEventListener("keydown", handleKey);
      window.addEventListener("scroll", handleScroll, true);
    }, 10);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("touchstart", handlePointer);
      document.removeEventListener("keydown", handleKey);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [isOpen, onClose, triggerRef, closeOnScroll]);

  const ready = position !== null;

  const style = {
    position: "fixed",
    top: position?.top ?? 0,
    left: position?.left ?? 0,
    maxWidth: "calc(100vw - 16px)",
    maxHeight: position?.maxHeight ? `${position.maxHeight}px` : undefined,
    overflowY: "auto",
    zIndex: 90,
    // Hidden until measured & clamped to prevent a one-frame flash off-screen.
    visibility: ready ? "visible" : "hidden",
  };

  return { menuRef, portalTarget, style, ready };
}
