"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Subscript,
  Superscript,
  List,
  ListOrdered,
  ListChecks,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Link2,
  Unlink,
  ImageIcon,
  Table as TableIcon,
  BarChart3,
  AlertCircle,
  Minus,
  Undo2,
  Redo2,
  Download,
  FileText,
  Loader2,
  Palette,
  Highlighter,
  Type,

} from "lucide-react";
import toast from "react-hot-toast";
import Tooltip from "@/components/ui/Tooltip";
import BlockTypeDropdown from "./BlockTypeDropdown";
import ColorPicker from "./ColorPicker";
import LinkPopover from "./LinkPopover";
import ImageModal from "./ImageModal";
import TableSizePicker from "./TableSizePicker";

/**
 * EditorToolbar — Full sticky toolbar for the unified editor.
 * All toolbar interactions are React components (no window.prompt).
 * All tooltips use the custom <Tooltip /> component — no native title attributes.
 */
export default function EditorToolbar({
  editor,
  noteId,
  slug,
  isPageView,
  onTogglePageView,
  shareToken = null,
}) {
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [highlightPickerOpen, setHighlightPickerOpen] = useState(false);
  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [fontMenuOpen, setFontMenuOpen] = useState(false);
  const [tableSizeOpen, setTableSizeOpen] = useState(false);

  /* Refs for portal-based popovers to calculate position */
  const colorBtnRef = useRef(null);
  const highlightBtnRef = useRef(null);
  const linkBtnRef = useRef(null);
  const fontBtnRef = useRef(null);
  const tableBtnRef = useRef(null);

  /* Close all portal dropdowns on scroll — prevents stale floating modals */
  useEffect(() => {
    const closeAll = () => {
      setColorPickerOpen(false);
      setHighlightPickerOpen(false);
      setLinkPopoverOpen(false);
      setFontMenuOpen(false);
      setTableSizeOpen(false);
    };
    window.addEventListener("scroll", closeAll, true);
    return () => window.removeEventListener("scroll", closeAll, true);
  }, []);



  const FONT_FAMILIES = [
    { label: "Default (Inter)", value: "Inter" },
    { label: "Serif", value: "Georgia" },
    { label: "Mono", value: "JetBrains Mono" },
    { label: "Roboto", value: "Roboto" },
    { label: "Arial", value: "Arial" },
    { label: "Times New Roman", value: "Times New Roman" },
  ];

  if (!editor) return null;

  return (
    <>
      <div className="flex items-center gap-0.5 p-2 border-b border-border-default bg-subtle rounded-t-lg overflow-x-auto toolbar-scroll">
        {/* History */}
        <ToolbarGroup>
          <Tooltip content="Undo" shortcut="Ctrl+Z">
            <ToolbarButton
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
            >
              <Undo2 className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <Tooltip content="Redo" shortcut="Ctrl+Y">
            <ToolbarButton
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
            >
              <Redo2 className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
        </ToolbarGroup>

        <ToolbarDivider />

        {/* Block Type Dropdown */}
        <BlockTypeDropdown editor={editor} />

        <ToolbarDivider />

        {/* Text Style */}
        <ToolbarGroup>
          <Tooltip content="Bold" shortcut="Ctrl+B">
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleBold().run()}
              active={editor.isActive("bold")}
            >
              <Bold className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <Tooltip content="Italic" shortcut="Ctrl+I">
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleItalic().run()}
              active={editor.isActive("italic")}
            >
              <Italic className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <Tooltip content="Underline" shortcut="Ctrl+U">
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              active={editor.isActive("underline")}
            >
              <UnderlineIcon className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <Tooltip content="Strikethrough">
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleStrike().run()}
              active={editor.isActive("strike")}
            >
              <Strikethrough className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
        </ToolbarGroup>

        <ToolbarDivider />

        {/* Script */}
        <ToolbarGroup>
          <Tooltip content="Subscript">
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleSubscript().run()}
              active={editor.isActive("subscript")}
            >
              <Subscript className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <Tooltip content="Superscript">
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleSuperscript().run()}
              active={editor.isActive("superscript")}
            >
              <Superscript className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
        </ToolbarGroup>

        <ToolbarDivider />

        {/* Lists */}
        <ToolbarGroup>
          <Tooltip content="Bullet List">
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              active={editor.isActive("bulletList")}
            >
              <List className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <Tooltip content="Numbered List">
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              active={editor.isActive("orderedList")}
            >
              <ListOrdered className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <Tooltip content="Task List">
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleTaskList().run()}
              active={editor.isActive("taskList")}
            >
              <ListChecks className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
        </ToolbarGroup>

        <ToolbarDivider />

        {/* Alignment */}
        <ToolbarGroup>
          <Tooltip content="Align Left">
            <ToolbarButton
              onClick={() => editor.chain().focus().setTextAlign("left").run()}
              active={editor.isActive({ textAlign: "left" })}
            >
              <AlignLeft className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <Tooltip content="Align Center">
            <ToolbarButton
              onClick={() => editor.chain().focus().setTextAlign("center").run()}
              active={editor.isActive({ textAlign: "center" })}
            >
              <AlignCenter className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <Tooltip content="Align Right">
            <ToolbarButton
              onClick={() => editor.chain().focus().setTextAlign("right").run()}
              active={editor.isActive({ textAlign: "right" })}
            >
              <AlignRight className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <Tooltip content="Justify">
            <ToolbarButton
              onClick={() => editor.chain().focus().setTextAlign("justify").run()}
              active={editor.isActive({ textAlign: "justify" })}
            >
              <AlignJustify className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
        </ToolbarGroup>

        <ToolbarDivider />

        {/* Color */}
        <ToolbarGroup>
          <Tooltip content="Text Color">
            <ToolbarButton
              ref={colorBtnRef}
              onClick={() => {
                setColorPickerOpen(!colorPickerOpen);
                setHighlightPickerOpen(false);
              }}
              active={colorPickerOpen}
            >
              <Palette className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <ColorPicker
            editor={editor}
            type="textColor"
            isOpen={colorPickerOpen}
            onClose={() => setColorPickerOpen(false)}
            triggerRef={colorBtnRef}
          />
          <Tooltip content="Highlight">
            <ToolbarButton
              ref={highlightBtnRef}
              onClick={() => {
                setHighlightPickerOpen(!highlightPickerOpen);
                setColorPickerOpen(false);
              }}
              active={highlightPickerOpen || editor.isActive("highlight")}
            >
              <Highlighter className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <ColorPicker
            editor={editor}
            type="highlight"
            isOpen={highlightPickerOpen}
            onClose={() => setHighlightPickerOpen(false)}
            triggerRef={highlightBtnRef}
          />
        </ToolbarGroup>

        <ToolbarDivider />

        {/* Links */}
        <ToolbarGroup>
          <Tooltip content="Insert Link">
            <ToolbarButton
              ref={linkBtnRef}
              onClick={() => setLinkPopoverOpen(!linkPopoverOpen)}
              active={editor.isActive("link") || linkPopoverOpen}
            >
              <Link2 className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <LinkPopover
            editor={editor}
            isOpen={linkPopoverOpen}
            onClose={() => setLinkPopoverOpen(false)}
            triggerRef={linkBtnRef}
          />
          {editor.isActive("link") && (
            <Tooltip content="Remove Link">
              <ToolbarButton
                onClick={() =>
                  editor.chain().focus().extendMarkRange("link").unsetLink().run()
                }
              >
                <Unlink className="w-4 h-4" />
              </ToolbarButton>
            </Tooltip>
          )}
        </ToolbarGroup>

        <ToolbarDivider />

        {/* Insert */}
        <ToolbarGroup>
          <Tooltip content="Insert Image">
            <ToolbarButton onClick={() => setImageModalOpen(true)}>
              <ImageIcon className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <Tooltip content="Insert Table">
            <ToolbarButton
              ref={tableBtnRef}
              onClick={() => setTableSizeOpen(!tableSizeOpen)}
              active={tableSizeOpen}
            >
              <TableIcon className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <TableSizePicker
            editor={editor}
            isOpen={tableSizeOpen}
            onClose={() => setTableSizeOpen(false)}
            triggerRef={tableBtnRef}
          />
          <Tooltip content="Insert Chart">
            <ToolbarButton
              onClick={() =>
                editor
                  .chain()
                  .focus()
                  .insertContent({ type: "chartBlock", attrs: {} })
                  .run()
              }
            >
              <BarChart3 className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <Tooltip content="Insert Callout">
            <ToolbarButton
              onClick={() =>
                editor
                  .chain()
                  .focus()
                  .insertContent({
                    type: "calloutBlock",
                    attrs: { emoji: "💡" },
                    content: [{ type: "text", text: "Type here..." }],
                  })
                  .run()
              }
            >
              <AlertCircle className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
          <Tooltip content="Horizontal Rule">
            <ToolbarButton
              onClick={() => editor.chain().focus().setHorizontalRule().run()}
            >
              <Minus className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
        </ToolbarGroup>

        <ToolbarDivider />

        {/* Font Family */}
        <Tooltip content="Font Family">
          <ToolbarButton
            ref={fontBtnRef}
            onClick={() => setFontMenuOpen(!fontMenuOpen)}
            active={fontMenuOpen}
          >
            <Type className="w-4 h-4" />
          </ToolbarButton>
        </Tooltip>
        <FontFamilyMenu
          editor={editor}
          fonts={FONT_FAMILIES}
          isOpen={fontMenuOpen}
          onClose={() => setFontMenuOpen(false)}
          triggerRef={fontBtnRef}
        />

        {/* Spacer + right side controls */}
        <div className="ml-auto flex items-center gap-1">
          {/* Page View Toggle */}
          <Tooltip content={isPageView ? "Normal View" : "Page View"}>
            <ToolbarButton onClick={onTogglePageView} active={isPageView}>
              <FileText className="w-4 h-4" />
            </ToolbarButton>
          </Tooltip>
        </div>
      </div>

      {/* Image Modal */}
      <ImageModal
        editor={editor}
        isOpen={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
      />
    </>
  );
}

/**
 * FontFamilyMenu — Dropdown for font family selection.
 * Renders via portal to escape toolbar overflow clipping.
 */
function FontFamilyMenu({ editor, fonts, isOpen, onClose, triggerRef }) {
  const menuRef = useRef(null);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (isOpen && triggerRef?.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const menuWidth = 192;
      let left = rect.left;
      if (left + menuWidth > window.innerWidth - 8) {
        left = window.innerWidth - menuWidth - 8;
      }
      setCoords({ top: rect.bottom + 4, left });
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

  if (!isOpen || !mounted) return null;

  const handleSelect = (font) => {
    editor.chain().focus().setFontFamily(font).run();
    onClose();
  };

  return createPortal(
    <div
      ref={menuRef}
      className="bg-surface border border-border-default rounded-lg shadow-lg py-1 w-48"
      /*
       * Inline style required: dropdown position uses runtime pixel values.
       * Documented exception.
       */
      style={{
        position: "fixed",
        top: coords.top,
        left: coords.left,
        zIndex: 80,
      }}
    >
      {fonts.map((f) => (
        <button
          key={f.value}
          onClick={() => handleSelect(f.value)}
          className="w-full text-left px-3 py-1.5 text-sm text-text-primary hover:bg-hover cursor-pointer transition-colors duration-fast"
        >
          {f.label}
        </button>
      ))}
      <div className="border-t border-border-default mt-1 pt-1">
        <button
          onClick={() => {
            editor.chain().focus().unsetFontFamily().run();
            onClose();
          }}
          className="w-full text-left px-3 py-1.5 text-sm text-text-tertiary hover:bg-hover cursor-pointer transition-colors duration-fast"
        >
          Reset to default
        </button>
      </div>
    </div>,
    document.getElementById("modal-root") || document.body
  );
}

import { forwardRef } from "react";

const ToolbarButton = forwardRef(function ToolbarButton(
  { onClick, active, disabled, children },
  ref
) {
  return (
    <button
      ref={ref}
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-center w-8 h-8 rounded-md transition-colors duration-fast cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
        active
          ? "bg-accent-light text-accent"
          : "text-text-secondary hover:bg-hover hover:text-text-primary"
      }`}
    >
      {children}
    </button>
  );
});

function ToolbarGroup({ children }) {
  return <div className="flex items-center gap-0.5">{children}</div>;
}

function ToolbarDivider() {
  return <div className="w-px h-5 bg-border-default mx-1 flex-shrink-0" />;
}
