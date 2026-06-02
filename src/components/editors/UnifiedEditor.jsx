"use client";

import { useEditor, EditorContent, BubbleMenu } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import CharacterCount from "@tiptap/extension-character-count";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import Highlight from "@tiptap/extension-highlight";
import Color from "@tiptap/extension-color";
import TextStyle from "@tiptap/extension-text-style";
import Link from "@tiptap/extension-link";
import SubscriptExt from "@tiptap/extension-subscript";
import SuperscriptExt from "@tiptap/extension-superscript";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Typography from "@tiptap/extension-typography";
import Focus from "@tiptap/extension-focus";
import FontFamily from "@tiptap/extension-font-family";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { common, createLowlight } from "lowlight";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Code,
  Link2,
  Unlink,
  Highlighter,
  Palette,
  Loader2,
  Clipboard,
  Eye,
  Download,
} from "lucide-react";
import toast from "react-hot-toast";
import Tooltip from "@/components/ui/Tooltip";

import UpgradeModal from "@/components/payments/UpgradeModal";
import { AUTOSAVE_DELAY_MS } from "@/lib/constants";
import ChartBlock from "./extensions/ChartBlock/ChartBlock";
import CalloutBlock from "./extensions/CalloutBlock";
import EditorToolbar from "./EditorToolbar";
import SlashCommandMenu from "./SlashCommandMenu";
import ColorPicker from "./ColorPicker";
import LinkPopover from "./LinkPopover";
import ImageModal from "./ImageModal";

const lowlight = createLowlight(common);

/**
 * UnifiedEditor — Single Tiptap editor combining all features.
 * Replaces both NormalEditor and NotionEditor.
 *
 * @param {string|null} shareToken — If present, sent as X-Share-Token header on every API call
 */
export default function UnifiedEditor({
  noteId: initialNoteId,
  initialContent,
  permission = "edit",
  isPasswordProtected = false,
  slug,
  namespace = "public",
  onSaveStatus,
  onNoteIdChange,
  shareToken = null,
}) {
  const { data: session } = useSession();
  const [saving, setSaving] = useState(false);
  const [noteId, setNoteId] = useState(initialNoteId);
  const [isPageView, setIsPageView] = useState(false);
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashFilter, setSlashFilter] = useState("");
  const [slashPosition, setSlashPosition] = useState({ top: 0, left: 0 });
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [upgradeFeature, setUpgradeFeature] = useState(null);
  const [saveBlocked, setSaveBlocked] = useState(false);
  const [saveBlockedReason, setSaveBlockedReason] = useState(null);
  const [pdfExporting, setPdfExporting] = useState(false);

  // Bubble menu sub-states
  const [bubbleColorOpen, setBubbleColorOpen] = useState(false);
  const [bubbleHighlightOpen, setBubbleHighlightOpen] = useState(false);
  const [bubbleLinkOpen, setBubbleLinkOpen] = useState(false);
  const initialContentHash = JSON.stringify(initialContent || { type: "doc", content: [{ type: "paragraph" }] });
  const lastSavedContentHashRef = useRef(initialContentHash);

  const saveTimerRef = useRef(null);
  const slashStartRef = useRef(null);
  const slashMenuRef = useRef(null);
  const bubbleColorBtnRef = useRef(null);
  const bubbleHighlightBtnRef = useRef(null);
  const bubbleLinkBtnRef = useRef(null);
  const isReadOnly = permission === "view";
  const isEditable = permission === "edit" || permission === "owner";

  // Load page view from localStorage
  useEffect(() => {
    if (typeof window !== "undefined" && slug) {
      const saved = localStorage.getItem(`notexo-pageview-${slug}`);
      if (saved === "true") setIsPageView(true);
    }
  }, [slug]);

  const togglePageView = useCallback(() => {
    setIsPageView((prev) => {
      const next = !prev;
      if (typeof window !== "undefined" && slug) {
        localStorage.setItem(`notexo-pageview-${slug}`, String(next));
      }
      return next;
    });
  }, [slug]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        codeBlock: false, // We use CodeBlockLowlight instead
      }),
      CodeBlockLowlight.configure({
        lowlight,
      }),
      Underline,
      Image.configure({
        HTMLAttributes: { class: "editor-image" },
      }),
      Placeholder.configure({
        placeholder: 'Type "/" for commands, or start writing...',
        showOnlyWhenEditable: true,
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      CharacterCount,
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      Highlight.configure({ multicolor: true }),
      Color,
      TextStyle,
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        // Only permit safe protocols — blocks javascript:/data:/vbscript: hrefs.
        protocols: ["http", "https", "mailto"],
        validate: (href) => /^(https?:|mailto:)/i.test(href),
      }),
      SubscriptExt,
      SuperscriptExt,
      TaskList,
      TaskItem.configure({ nested: true }),
      Typography,
      Focus.configure({
        className: "has-focus",
        mode: "all",
      }),
      FontFamily,
      ChartBlock,
      CalloutBlock,
    ],
    content: initialContent || { type: "doc", content: [{ type: "paragraph" }] },
    editorProps: {
      attributes: {
        class: "focus:outline-none",
      },
      handleKeyDown: (view, event) => {
        // Slash command handling
        if (event.key === "/" && !slashOpen && isEditable) {
          setTimeout(() => {
            const coords = view.coordsAtPos(view.state.selection.from);
            // Clamp the floating menu fully inside the viewport so it is never
            // clipped on small screens (menu is 280×≤320, see globals.css).
            const MARGIN = 8;
            const menuW = Math.min(280, window.innerWidth - MARGIN * 2);
            const menuH = 320;
            let left = coords.left;
            if (left + menuW > window.innerWidth - MARGIN) {
              left = window.innerWidth - menuW - MARGIN;
            }
            left = Math.max(MARGIN, left);
            let top = coords.bottom + 8;
            if (top + menuH > window.innerHeight - MARGIN) {
              // Not enough room below — flip above the caret.
              top = Math.max(MARGIN, coords.top - 8 - menuH);
            }
            setSlashPosition({ top, left });
            setSlashOpen(true);
            setSlashFilter("");
            slashStartRef.current = view.state.selection.from;
          }, 10);
          return false;
        }

        if (slashOpen && slashMenuRef.current) {
          const handled = slashMenuRef.current.handleKeyDown(event);
          if (handled) return true;
        }

        return false;
      },
    },
    onUpdate: ({ editor }) => {
      if (isReadOnly || saveBlocked) return;

      // Track slash filter text
      if (slashOpen && slashStartRef.current !== null) {
        const currentPos = editor.state.selection.from;
        const text = editor.state.doc.textBetween(
          slashStartRef.current,
          currentPos,
          ""
        );
        if (text.startsWith("/")) {
          setSlashFilter(text.slice(1));
        } else {
          setSlashOpen(false);
        }
      }

      debouncedSave(editor.getJSON());
    },
  });

  const executeSlashCommand = useCallback(
    (command) => {
      if (!editor || !command) return;

      // Delete the slash text
      if (slashStartRef.current !== null) {
        const currentPos = editor.state.selection.from;
        editor
          .chain()
          .focus()
          .deleteRange({
            from: slashStartRef.current,
            to: currentPos,
          })
          .run();
      }

      command.command(editor, { openImageModal: () => setImageModalOpen(true) });
      setSlashOpen(false);
      slashStartRef.current = null;
    },
    [editor]
  );

  const debouncedSave = useCallback(
    (content, { force = false } = {}) => {
      if (saveBlocked && !force) return;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      const contentHash = JSON.stringify(content);
      if (!force && contentHash === lastSavedContentHashRef.current) {
        onSaveStatus?.("saved");
        return;
      }

      saveTimerRef.current = setTimeout(async () => {
        try {
          setSaving(true);
          onSaveStatus?.("saving");

          // Build headers — include share token if present
          const headers = { "Content-Type": "application/json" };
          if (shareToken) {
            headers["X-Share-Token"] = shareToken;
          }

          const res = await fetch("/api/notes", {
            method: "POST",
            headers,
            body: JSON.stringify({
              slug,
              namespace,
              content,
              noteId,
            }),
          });

          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            const msg = data?.message || "";

            // Handle specific 403 reasons — stop autosave permanently
            if (res.status === 403) {
              setSaveBlocked(true);
              let blockedReason = "other";
              if (msg.toLowerCase().includes("read-only")) {
                blockedReason = "read-only";
                toast.error("This note is read-only");
              } else if (msg.toLowerCase().includes("password")) {
                blockedReason = "password";
                toast.error("Password required to edit");
              } else if (msg.toLowerCase().includes("view-only") || msg.toLowerCase().includes("view only")) {
                blockedReason = "view-only";
                toast.error("You have view-only access");
              } else if (msg.toLowerCase().includes("expired")) {
                blockedReason = "expired";
                toast.error("Your access has expired");
              } else {
                toast.error(msg || "Save blocked");
              }
              setSaveBlockedReason(blockedReason);
              onSaveStatus?.("error");
              return;
            }

            if (res.status === 429) {
              toast.error(msg || "Too many requests. Please wait.");
              onSaveStatus?.("error");
              return;
            }

            toast.error(msg || "Failed to save");
            onSaveStatus?.("error");
          } else {
            const data = await res.json();
            // Update noteId if this was a first save (upsert)
            if (data.noteId && !noteId) {
              setNoteId(data.noteId);
              onNoteIdChange?.(data.noteId);
            }
            setSaveBlocked(false);
            setSaveBlockedReason(null);
            onSaveStatus?.("saved");
            lastSavedContentHashRef.current = contentHash;
          }
        } catch {
          toast.error("Network error while saving");
          onSaveStatus?.("error");
        } finally {
          setSaving(false);
        }
      }, AUTOSAVE_DELAY_MS);
    },
    [slug, namespace, noteId, onSaveStatus, onNoteIdChange, shareToken, saveBlocked]
  );

  // Copy all text — available to anyone with at least view access
  useEffect(() => {
    if (!editor || !saveBlocked || !isEditable || isReadOnly) return;

    if (saveBlockedReason !== "password" || isPasswordProtected) return;

    setSaveBlocked(false);
    setSaveBlockedReason(null);
    debouncedSave(editor.getJSON(), { force: true });
  }, [
    editor,
    saveBlocked,
    saveBlockedReason,
    isPasswordProtected,
    isEditable,
    isReadOnly,
    debouncedSave,
  ]);

  const handleCopyContent = useCallback(() => {
    const text = editor?.getText() || "";
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success("Content copied"))
      .catch(() => toast.error("Failed to copy"));
  }, [editor]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  // Close slash menu on click outside
  useEffect(() => {
    if (!slashOpen) return;
    const handleClick = (e) => {
      if (slashOpen) setSlashOpen(false);
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [slashOpen]);

  useEffect(() => {
  if (!editor) return;

  requestAnimationFrame(() => {
    editor.setEditable(isEditable && !isReadOnly);
  });
}, [editor, isEditable, isReadOnly]);

  if (!editor) return null;

  const wordCount = editor.storage.characterCount?.words() || 0;

  return (
    <div className="tiptap-editor">
      {/* Read-only banner */}
<div
  className={`
    flex items-center gap-2 px-3 py-2
    bg-subtle border border-border-default
    rounded-t-lg text-xs text-text-secondary
    transition-all duration-200
    ${isReadOnly ? "opacity-100" : "opacity-0 h-0 overflow-hidden border-0 p-0"}
  `}
>
  <Eye className="w-3.5 h-3.5 flex-shrink-0" />
  <span>You are viewing this note in read-only mode</span>
</div>


{/* Toolbar */}
<div
  className={`
    transition-all duration-200
    ${isEditable && !isReadOnly
      ? "opacity-100"
      : "opacity-0 pointer-events-none h-0 overflow-hidden"
    }
  `}
>
  <EditorToolbar
    editor={editor}
    noteId={noteId}
    slug={slug}
    isPageView={isPageView}
    onTogglePageView={togglePageView}
    shareToken={shareToken}
  />
</div>

      {/* Bubble Menu for inline formatting on text selection */}
<BubbleMenu
  editor={editor}
  shouldShow={({ editor }) => {
    return (
      isEditable &&
      !isReadOnly &&
      editor.view.hasFocus() &&
      !editor.state.selection.empty
    );
  }}
  tippyOptions={{
    duration: 150,
    maxWidth: "none",
  }}
  className={`bubble-menu ${
    !isEditable || isReadOnly ? "hidden" : ""
  }`}
>
  <button
    onClick={() => editor.chain().focus().toggleBold().run()}
    className={editor.isActive("bold") ? "is-active" : ""}
  >
    <Bold className="w-4 h-4" />
  </button>

  <button
    onClick={() => editor.chain().focus().toggleItalic().run()}
    className={editor.isActive("italic") ? "is-active" : ""}
  >
    <Italic className="w-4 h-4" />
  </button>

  <button
    onClick={() => editor.chain().focus().toggleUnderline().run()}
    className={editor.isActive("underline") ? "is-active" : ""}
  >
    <UnderlineIcon className="w-4 h-4" />
  </button>

  <button
    onClick={() => editor.chain().focus().toggleStrike().run()}
    className={editor.isActive("strike") ? "is-active" : ""}
  >
    <Strikethrough className="w-4 h-4" />
  </button>

  <button
    onClick={() => editor.chain().focus().toggleCode().run()}
    className={editor.isActive("code") ? "is-active" : ""}
  >
    <Code className="w-4 h-4" />
  </button>

  <div className="w-px h-5 bg-border-default mx-0.5" />

  <button
    ref={bubbleColorBtnRef}
    onClick={() => {
      setBubbleHighlightOpen(false);
      setBubbleLinkOpen(false);
      setBubbleColorOpen(!bubbleColorOpen);
    }}
    className={bubbleColorOpen ? "is-active" : ""}
  >
    <Palette className="w-4 h-4" />
  </button>

  <ColorPicker
    editor={editor}
    type="textColor"
    isOpen={bubbleColorOpen}
    onClose={() => setBubbleColorOpen(false)}
    triggerRef={bubbleColorBtnRef}
  />

  <button
    ref={bubbleHighlightBtnRef}
    onClick={() => {
      setBubbleColorOpen(false);
      setBubbleLinkOpen(false);
      setBubbleHighlightOpen(!bubbleHighlightOpen);
    }}
    className={
      editor.isActive("highlight") || bubbleHighlightOpen
        ? "is-active"
        : ""
    }
  >
    <Highlighter className="w-4 h-4" />
  </button>

  <ColorPicker
    editor={editor}
    type="highlight"
    isOpen={bubbleHighlightOpen}
    onClose={() => setBubbleHighlightOpen(false)}
    triggerRef={bubbleHighlightBtnRef}
  />

  <button
    ref={bubbleLinkBtnRef}
    onClick={() => {
      setBubbleColorOpen(false);
      setBubbleHighlightOpen(false);
      setBubbleLinkOpen(!bubbleLinkOpen);
    }}
    className={
      editor.isActive("link") || bubbleLinkOpen
        ? "is-active"
        : ""
    }
  >
    <Link2 className="w-4 h-4" />
  </button>

  <LinkPopover
    editor={editor}
    isOpen={bubbleLinkOpen}
    onClose={() => setBubbleLinkOpen(false)}
    triggerRef={bubbleLinkBtnRef}
  />
</BubbleMenu>

      {/* Editor Content */}
      <div
        className={
          isPageView
            ? "page-view-container"
            : `bg-surface ${isReadOnly ? (isEditable ? "rounded-b-lg" : "rounded-b-lg") : "rounded-b-lg"} border border-border-default ${isReadOnly ? "" : "border-t-0"} min-h-[60vh] shadow-sm`
        }
      >
        <div className={isPageView ? "page-view-page" : ""}>
          <EditorContent editor={editor} />
        </div>
      </div>

      {/* Slash Command Menu */}
      <SlashCommandMenu
        ref={slashMenuRef}
        editor={editor}
        isOpen={slashOpen}
        onClose={() => setSlashOpen(false)}
        onExecute={executeSlashCommand}
        position={slashPosition}
        filter={slashFilter}
        callbacks={{ openImageModal: () => setImageModalOpen(true) }}
      />

      {/* Image Modal (opened from slash commands or toolbar) */}
      <ImageModal
        editor={editor}
        isOpen={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
      />

      {/* Status bar — always visible */}
      <div className="flex items-center justify-between mt-2 px-1">
        <div className="flex items-center gap-3">
          <span className="text-xs text-text-tertiary">{wordCount} words</span>
          {/* Copy button — available to anyone with view access */}
          <Tooltip content="Copy all text">
            <button
              onClick={handleCopyContent}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs text-text-tertiary hover:text-text-primary hover:bg-hover rounded-md cursor-pointer transition-colors duration-fast"
            >
              <Clipboard className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Copy</span>
            </button>
          </Tooltip>
          {/* PDF Export — available to anyone with view access */}
          <Tooltip content="Export as PDF">
            <button
              onClick={async () => {
                if (!noteId) {
                  toast.error("Save the note first before exporting");
                  return;
                }
                // Pro gate first — opening the upgrade modal must not leave the
                // button stuck in a loading state.
                if (session?.user?.plan !== "pro") {
                  setUpgradeFeature("pdf_export");
                  return;
                }
                setPdfExporting(true);

                try {
                  const headers = {};
                  if (shareToken) {
                    headers["X-Share-Token"] = shareToken;
                  }
                  const res = await fetch(`/api/notes/${noteId}/export-pdf`, { headers });
                  if (!res.ok) {
                    const data = await res.json().catch(() => ({}));
                    toast.error(data?.message || "PDF export failed");
                    if (data?.upgradeRequired) {
                      setUpgradeFeature("pdf_export");
                      return;
                    }
                    return;
                  }
                  const blob = await res.blob();
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `${slug || "note"}.pdf`;
                  a.click();
                  URL.revokeObjectURL(url);
                  toast.success("PDF downloaded");
                } catch {
                  toast.error("PDF export failed");
                } finally {
                  setPdfExporting(false);
                }
              }}
              disabled={pdfExporting}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs text-text-tertiary hover:text-text-primary hover:bg-hover rounded-md cursor-pointer transition-colors duration-fast disabled:opacity-50"
            >
              {pdfExporting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">PDF</span>
            </button>
          </Tooltip>
        </div>
        <div className="text-xs">
          {isReadOnly ? (
            <span className="text-text-tertiary">Read only</span>
          ) : saveBlocked ? (
            <span className="text-error">Save blocked</span>
          ) : saving ? (
            <span className="text-warning flex items-center gap-1">
              <Loader2 className="w-3 h-3 animate-spin" />
              Saving...
            </span>
          ) : (
            <span className="text-success">Saved</span>
          )}
        </div>
      </div>
      <UpgradeModal
        isOpen={Boolean(upgradeFeature)}
        onClose={() => setUpgradeFeature(null)}
        feature={upgradeFeature || "pdf_export"}
      />
    </div>
  );
}
