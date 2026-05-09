"use client";

import dynamic from "next/dynamic";
import { Copy, Eye } from "lucide-react";
import toast from "react-hot-toast";
import Tooltip from "@/components/ui/Tooltip";

const UnifiedEditor = dynamic(
  () => import("@/components/editors/UnifiedEditor"),
  { ssr: false }
);

export default function ShareLinkClient({ initialData }) {
  const {
    noteId,
    slug,
    content: initialContent,
    permission,
    token,
  } = initialData;

  return (
    <div className="max-w-content mx-auto px-4 py-6 md:px-6 md:py-8">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-lg font-bold text-text-primary">
          Shared Note
        </h1>
        <div className="flex items-center gap-2">
          <Tooltip content="Copy URL">
            <button
              onClick={() => {
                navigator.clipboard
                  .writeText(window.location.href)
                  .then(() => toast.success("URL copied"))
                  .catch(() => toast.error("Failed to copy"));
              }}
              className="p-1.5 rounded-md hover:bg-hover transition-colors duration-fast text-text-tertiary hover:text-text-primary"
            >
              <Copy className="w-4 h-4" />
            </button>
          </Tooltip>
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md ${
            permission === "edit"
              ? "bg-accent-light text-accent"
              : "bg-subtle text-text-secondary"
          }`}>
            {permission === "edit" ? "Can edit" : (
              <>
                <Eye className="w-3 h-3" />
                View only
              </>
            )}
          </span>
        </div>
      </div>

      <UnifiedEditor
        noteId={noteId}
        initialContent={initialContent}
        permission={permission}
        slug={slug}
        namespace="private"
        shareToken={token}
        onSaveStatus={() => {}}
      />
    </div>
  );
}
