"use client";

import { useState, useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from "react";
import {
  Type,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  List,
  ListOrdered,
  ListChecks,
  Quote,
  CodeSquare,
  Minus,
  ImageIcon,
  Table as TableIcon,
  AlertCircle,
  BarChart3,
} from "lucide-react";

const SLASH_COMMANDS = [
  // Text
  { title: "Paragraph", description: "Plain text block", icon: Type, category: "Text", command: (e) => e.chain().focus().setParagraph().run() },
  { title: "Heading 1", description: "Large heading", icon: Heading1, category: "Text", command: (e) => e.chain().focus().toggleHeading({ level: 1 }).run() },
  { title: "Heading 2", description: "Medium heading", icon: Heading2, category: "Text", command: (e) => e.chain().focus().toggleHeading({ level: 2 }).run() },
  { title: "Heading 3", description: "Small heading", icon: Heading3, category: "Text", command: (e) => e.chain().focus().toggleHeading({ level: 3 }).run() },
  { title: "Heading 4", description: "Tiny heading", icon: Heading4, category: "Text", command: (e) => e.chain().focus().toggleHeading({ level: 4 }).run() },
  { title: "Heading 5", description: "Smaller heading", icon: Heading5, category: "Text", command: (e) => e.chain().focus().toggleHeading({ level: 5 }).run() },
  { title: "Heading 6", description: "Smallest heading", icon: Heading6, category: "Text", command: (e) => e.chain().focus().toggleHeading({ level: 6 }).run() },
  // Lists
  { title: "Bullet List", description: "Unordered list", icon: List, category: "Lists", command: (e) => e.chain().focus().toggleBulletList().run() },
  { title: "Numbered List", description: "Ordered list", icon: ListOrdered, category: "Lists", command: (e) => e.chain().focus().toggleOrderedList().run() },
  { title: "Task List", description: "List with checkboxes", icon: ListChecks, category: "Lists", command: (e) => e.chain().focus().toggleTaskList().run() },
  // Blocks
  { title: "Blockquote", description: "Quote block", icon: Quote, category: "Blocks", command: (e) => e.chain().focus().toggleBlockquote().run() },
  { title: "Code Block", description: "Syntax highlighted code", icon: CodeSquare, category: "Blocks", command: (e) => e.chain().focus().toggleCodeBlock().run() },
  { title: "Divider", description: "Horizontal rule", icon: Minus, category: "Blocks", command: (e) => e.chain().focus().setHorizontalRule().run() },
  // Media
  {
    title: "Image",
    description: "Insert from URL",
    icon: ImageIcon,
    category: "Media",
    command: (e, { openImageModal }) => {
      if (openImageModal) openImageModal();
    },
  },
  {
    title: "Table",
    description: "3×3 table with header",
    icon: TableIcon,
    category: "Media",
    command: (e) => e.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
  },
  // Advanced
  {
    title: "Chart",
    description: "Interactive chart",
    icon: BarChart3,
    category: "Advanced",
    command: (e) => e.chain().focus().insertContent({ type: "chartBlock", attrs: {} }).run(),
  },
  {
    title: "Callout",
    description: "Highlighted callout box",
    icon: AlertCircle,
    category: "Advanced",
    command: (e) =>
      e
        .chain()
        .focus()
        .insertContent({
          type: "calloutBlock",
          attrs: { emoji: "💡" },
          content: [{ type: "text", text: "Type here..." }],
        })
        .run(),
  },
];

/**
 * SlashCommandMenu — React floating panel for slash commands.
 * Positioned via getBoundingClientRect, keyboard navigation, filtering.
 */
const SlashCommandMenu = forwardRef(function SlashCommandMenu(
  { editor, isOpen, onClose, onExecute, position, filter = "", callbacks = {} },
  ref
) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const menuRef = useRef(null);

  const filteredCommands = filter
    ? SLASH_COMMANDS.filter((cmd) =>
        cmd.title.toLowerCase().includes(filter.toLowerCase())
      )
    : SLASH_COMMANDS;

  // Reset selection when filter changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [filter]);

  // Expose keyboard handling to parent
  useImperativeHandle(ref, () => ({
    handleKeyDown(event) {
      if (!isOpen) return false;

      if (event.key === "ArrowDown") {
        event.preventDefault();
        setSelectedIndex((prev) =>
          prev < filteredCommands.length - 1 ? prev + 1 : 0
        );
        return true;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setSelectedIndex((prev) =>
          prev > 0 ? prev - 1 : filteredCommands.length - 1
        );
        return true;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        const cmd = filteredCommands[selectedIndex];
        if (cmd) {
          onExecute(cmd);
        }
        return true;
      }
      if (event.key === "Escape") {
        onClose();
        return true;
      }
      return false;
    },
  }));

  // Scroll selected item into view
  useEffect(() => {
    const el = menuRef.current?.querySelector(`[data-index="${selectedIndex}"]`);
    if (el) el.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  if (!isOpen || filteredCommands.length === 0) return null;

  // Group commands by category
  const grouped = {};
  filteredCommands.forEach((cmd, idx) => {
    if (!grouped[cmd.category]) grouped[cmd.category] = [];
    grouped[cmd.category].push({ ...cmd, globalIndex: idx });
  });

  return (
    <div
      ref={menuRef}
      className="slash-command-menu fixed z-[90]"
      /*
       * Inline style required: cursor-positioned floating panel uses runtime
       * pixel values from getBoundingClientRect. Cannot use Tailwind classes
       * for dynamic, computed positions. This is a documented exception.
       */
      style={{ top: position?.top || 0, left: position?.left || 0 }}
    >
      <div className="py-1">
        {Object.entries(grouped).map(([category, commands]) => (
          <div key={category}>
            <div className="px-3 py-1.5 text-xs font-medium text-text-tertiary uppercase tracking-wider">
              {category}
            </div>
            {commands.map((cmd) => {
              const Icon = cmd.icon;
              return (
                <button
                  key={cmd.title}
                  data-index={cmd.globalIndex}
                  className={`slash-command-item w-full text-left ${
                    cmd.globalIndex === selectedIndex ? "is-selected" : ""
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onExecute(cmd);
                  }}
                  onMouseEnter={() => setSelectedIndex(cmd.globalIndex)}
                >
                  <div className="slash-command-item-icon">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-text-primary block">
                      {cmd.title}
                    </span>
                    <span className="text-xs text-text-tertiary">
                      {cmd.description}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
});

export default SlashCommandMenu;
export { SLASH_COMMANDS };
