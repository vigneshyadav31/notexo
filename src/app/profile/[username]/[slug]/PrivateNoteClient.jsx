"use client";

import dynamic from "next/dynamic";
import SharePanel from "@/components/sharing/SharePanel";
import { useState } from "react";
import { Copy, Globe, Lock, Settings, X, Share2 } from "lucide-react";
import toast from "react-hot-toast";
import Tooltip from "@/components/ui/Tooltip";

const UnifiedEditor = dynamic(
  () => import("@/components/editors/UnifiedEditor"),
  { ssr: false }
);

export default function PrivateNoteClient({ initialData }) {
  const {
    id,
    slug,
    username,
    content: initialContent,
    permission,
    isOwner,
    visibility: initialVisibility,
  } = initialData;

  const [showSettings, setShowSettings] = useState(false);
  const [showSharePanel, setShowSharePanel] = useState(false);
  const [visibility, setVisibility] = useState(initialVisibility);

  return (
    <div className="max-w-content mx-auto px-4 py-6 md:px-6 md:py-8">
      {/* Note Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2 min-w-0">
          <h1 className="text-lg font-bold text-text-primary truncate">
            /@{username}/{slug}
          </h1>
          <button
            onClick={() => {
              navigator.clipboard
                .writeText(`${window.location.origin}/@${username}/${slug}`)
                .then(() => toast.success("URL copied"))
                .catch(() => toast.error("Failed to copy"));
            }}
            className="flex-shrink-0 p-1.5 rounded-md hover:bg-hover transition-colors duration-fast text-text-tertiary hover:text-text-primary"
          >
            <Copy className="w-4 h-4" />
          </button>
          {visibility === "public" ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-success-light text-success rounded-md">
              <Globe className="w-3 h-3" />
              Public
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-warning-light text-warning rounded-md">
              <Lock className="w-3 h-3" />
              Private
            </span>
          )}
        </div>

        {isOwner && (
          <div className="flex items-center gap-1">
            <Tooltip content="Share">
              <button
                onClick={() => {
                  setShowSharePanel(!showSharePanel);
                  setShowSettings(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-md hover:bg-hover transition-colors duration-fast text-text-secondary hover:text-text-primary"
              >
                <Share2 className="w-4 h-4" />
                <span className="hidden sm:inline">Share</span>
              </button>
            </Tooltip>
            <Tooltip content="Settings">
              <button
                onClick={() => {
                  setShowSettings(!showSettings);
                  setShowSharePanel(false);
                }}
                className="p-2 rounded-md hover:bg-hover transition-colors duration-fast text-text-secondary hover:text-text-primary"
              >
                <Settings className="w-4.5 h-4.5" />
              </button>
            </Tooltip>
          </div>
        )}
      </div>

      {/* Settings Panel (inline) */}
      {showSettings && isOwner && (
        <div className="mb-5 p-5 bg-surface rounded-xl border border-border-default shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-text-primary">Settings</h2>
            <button
              onClick={() => setShowSettings(false)}
              className="p-1 rounded-md hover:bg-hover transition-colors duration-fast text-text-tertiary"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <SettingsControls slug={slug} />
        </div>
      )}

      {/* Unified Editor */}
      <UnifiedEditor
        noteId={id}
        initialContent={initialContent}
        permission={permission}
        slug={slug}
        namespace="private"
        onSaveStatus={() => {}}
      />

      {/* Share Panel Drawer */}
      <SharePanel
        noteId={id}
        slug={slug}
        username={username}
        isOpen={showSharePanel}
        onClose={() => setShowSharePanel(false)}
      />
    </div>
  );
}

function SettingsControls({ slug }) {
  const [expiryDate, setExpiryDate] = useState("");
  const [loading, setLoading] = useState(false);

  const setExpiry = async () => {
    if (!expiryDate) return;
    setLoading(true);
    try {
      const res = await fetch("/api/notes/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          namespace: "private",
          expiresAt: new Date(expiryDate).toISOString(),
        }),
      });
      if (res.ok) toast.success("Expiry set");
      else toast.error("Failed");
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <p className="text-xs font-medium text-text-secondary mb-2">Auto-Expiry</p>
      <div className="flex gap-2">
        <input
          type="datetime-local"
          value={expiryDate}
          onChange={(e) => setExpiryDate(e.target.value)}
          className="flex-1 px-3 py-1.5 text-sm bg-subtle border border-border-default rounded-md outline-none focus:border-accent text-text-primary"
        />
        <button
          onClick={setExpiry}
          disabled={loading}
          className="px-3 py-1.5 text-xs font-medium bg-primary-btn text-text-inverted rounded-md hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50"
        >
          Set
        </button>
      </div>
    </div>
  );
}
