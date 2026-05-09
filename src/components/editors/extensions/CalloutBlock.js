"use client";

import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewContent } from "@tiptap/react";

/**
 * CalloutBlock — Custom Tiptap Node Extension
 * Renders a callout container with an emoji icon and editable text content.
 */

function CalloutComponent({ node, updateAttributes }) {
  const emoji = node.attrs.emoji || "💡";

  return (
    <NodeViewWrapper className="callout-block" data-type="callout">
      <button
        className="callout-emoji"
        contentEditable={false}
        onClick={() => {
          const emojis = ["💡", "⚠️", "ℹ️", "✅", "🔥", "📌", "🚀", "💬"];
          const currentIndex = emojis.indexOf(emoji);
          const nextEmoji = emojis[(currentIndex + 1) % emojis.length];
          updateAttributes({ emoji: nextEmoji });
        }}
        aria-label="Click to change icon"
      >
        {emoji}
      </button>
      <NodeViewContent className="callout-content" />
    </NodeViewWrapper>
  );
}

const CalloutBlock = Node.create({
  name: "calloutBlock",
  group: "block",
  content: "inline*",

  addAttributes() {
    return {
      emoji: {
        default: "💡",
        parseHTML: (element) => element.getAttribute("data-emoji") || "💡",
        renderHTML: (attributes) => ({
          "data-emoji": attributes.emoji,
        }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="callout"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "callout",
        class: "callout-block",
      }),
      0,
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(CalloutComponent);
  },
});

export default CalloutBlock;
