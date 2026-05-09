"use client";

import { useState, useRef, useEffect } from "react";
import { ImageIcon, Loader2 } from "lucide-react";
import Modal from "@/components/ui/Modal";
import toast from "react-hot-toast";

/**
 * ImageModal — Modal with URL input for inserting images.
 * Replaces window.prompt for image URL input.
 */
export default function ImageModal({ editor, isOpen, onClose }) {
  const [url, setUrl] = useState("");
  const [validating, setValidating] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setUrl("");
      setValidating(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const insertImage = async () => {
    const trimmed = url.trim();
    if (!trimmed) {
      toast.error("Please enter an image URL");
      return;
    }

    // Validate URL format
    try {
      new URL(trimmed);
    } catch {
      toast.error("Please enter a valid URL");
      return;
    }

    if (!editor) {
      toast.error("Editor not available");
      return;
    }

    setValidating(true);

    try {
      // Quick validation — try to load the image
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = trimmed;
        setTimeout(reject, 8000);
      });

      // Close modal first, then insert to avoid focus conflicts
      onClose();

      // Small delay to let the modal unmount and restore focus
      setTimeout(() => {
        try {
          editor.chain().focus().setImage({ src: trimmed }).run();
        } catch (err) {
          console.error("Image insertion error:", err);
          toast.error("Failed to insert image");
        }
      }, 50);
    } catch {
      toast.error("Could not load image. Check the URL and try again.");
    } finally {
      setValidating(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Insert Image">
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1.5">
            Image URL
          </label>
          <input
            ref={inputRef}
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                insertImage();
              }
            }}
            placeholder="https://example.com/image.png"
            className="w-full px-3 py-2.5 text-sm bg-subtle border border-border-default rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-focus-ring text-text-primary placeholder:text-text-tertiary"
          />
          <p className="mt-1.5 text-xs text-text-tertiary">
            Enter a direct URL to an image (JPG, PNG, GIF, WebP)
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-text-secondary border border-border-default rounded-lg hover:bg-hover transition-colors duration-fast"
          >
            Cancel
          </button>
          <button
            onClick={insertImage}
            disabled={validating}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50"
          >
            {validating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ImageIcon className="w-4 h-4" />
            )}
            Insert
          </button>
        </div>
      </div>
    </Modal>
  );
}
