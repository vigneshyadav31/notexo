"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import {
  Copy,
  Lock,
  Unlock,
  Eye,
  Settings,
  X,
  Loader2,
  KeyRound,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import Tooltip from "@/components/ui/Tooltip";
import Modal from "@/components/ui/Modal";
import SupportRequestModal from "@/components/ui/SupportRequestModal";
import UsageWidget from "@/components/usage/UsageWidget";
import { TopBannerAd, RectangleAd, SkyscraperAd } from "@/components/ads/AdSlots";

const UnifiedEditor = dynamic(
  () => import("@/components/editors/UnifiedEditor"),
  { ssr: false }
);

export default function PublicNoteClient({ initialData }) {
  const {
    slug,
    content: initialContent,
    isPasswordProtected: initialPasswordProtected,
    isReadOnly: initialReadOnly,
    showExpiredBanner,
  } = initialData;

  const [noteId, setNoteId] = useState(initialData.id);
  const [isPasswordProtected, setIsPasswordProtected] = useState(initialPasswordProtected);
  const [passwordVerified, setPasswordVerified] = useState(!initialPasswordProtected);
  const [isReadOnly, setIsReadOnly] = useState(initialReadOnly);
  const [saveStatus, setSaveStatus] = useState("saved");
  const [showSettings, setShowSettings] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [unlockedContent, setUnlockedContent] = useState(initialContent);
  const [showRelockPrompt, setShowRelockPrompt] = useState(false);

  const verifyNotePassword = async (passwordToVerify) => {
    const res = await fetch("/api/notes/verify-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, password: passwordToVerify }),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        message:
          data?.message ||
          (res.status === 429
            ? "Too many attempts. Please wait."
            : "Wrong password"),
      };
    }

    setPasswordVerified(true);
    setIsPasswordProtected(false);
    setIsReadOnly(data.isReadOnly || false);
    if (data.content) {
      setUnlockedContent(data.content);
    }
    if (data.noteId) {
      setNoteId(data.noteId);
    }
    setShowRelockPrompt(true);

    return { ok: true, data };
  };

  // Show one-time expired note banner (stored in sessionStorage)
  useEffect(() => {
    if (showExpiredBanner && typeof window !== "undefined") {
      const key = `notexo-expired-banner-${slug}`;
      if (!sessionStorage.getItem(key)) {
        setBannerVisible(true);
        sessionStorage.setItem(key, "1");
      }
    }
  }, [showExpiredBanner, slug]);

  // Password gate — Mode 3 (password + NOT read-only) only
  // Mode 4 (password + read-only) shows content without password
  if (isPasswordProtected && !passwordVerified && !isReadOnly) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="bg-surface rounded-xl border border-border-default shadow-lg p-6">
            <div className="w-12 h-12 rounded-xl bg-warning-light flex items-center justify-center mx-auto mb-4">
              <KeyRound className="w-6 h-6 text-warning" />
            </div>
            <h2 className="text-lg font-bold text-text-primary text-center mb-1">
              Protected Note
            </h2>
            <p className="text-sm text-text-secondary text-center mb-5">
              This note is password protected. Enter the password to continue.
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!password.trim()) return;
                setPasswordLoading(true);
                try {
                  const result = await verifyNotePassword(password);
                  if (result.ok) {
                    setPassword("");
                    toast.success("Access granted - note unlocked");
                  } else {
                    toast.error(result.message);
                  }
                } catch {
                  toast.error("Network error");
                } finally {
                  setPasswordLoading(false);
                }
              }}
            >
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 text-sm bg-subtle border border-border-default rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-focus-ring mb-3 text-text-primary placeholder:text-text-tertiary"
                autoFocus
              />
              <button
                type="submit"
                disabled={passwordLoading}
                className="w-full py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {passwordLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Unlock className="w-4 h-4" />
                )}
                Unlock
              </button>
            </form>
            <div className="mt-4 text-center">
              <button
                onClick={() => setSupportModalOpen(true)}
                className="text-xs text-text-tertiary hover:text-text-secondary underline transition-colors duration-fast"
              >
                Forgot the password? Request access →
              </button>
            </div>
          </div>
        </div>
        <SupportRequestModal
          slug={slug}
          isOpen={supportModalOpen}
          onClose={() => setSupportModalOpen(false)}
        />
      </div>
    );
  }

  const permission = isReadOnly ? "view" : "edit";

  return (
    <div className="max-w-content mx-auto px-4 py-6 md:px-6 md:py-8">
      {/* Sponsored skyscraper — wide screens only, fixed to the right gutter */}
      <SkyscraperAd />

      {/* Sponsored top banner — responsive (leaderboard / mobile) */}
      <TopBannerAd />

      {/* Resource usage — transparency panel at the top */}
      <UsageWidget />

      {/* Expired note banner — one-time per session */}
      {bannerVisible && (
        <div className="mb-4 p-3 bg-warning-light border border-warning/20 rounded-lg flex items-center justify-between">
          <p className="text-sm text-warning font-medium">
            This note previously existed but has expired. You&apos;re now looking at a fresh note.
          </p>
          <button
            onClick={() => setBannerVisible(false)}
            className="p-1 rounded-md hover:bg-warning/10 transition-colors duration-fast text-warning ml-2 flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Re-lock prompt — shown after password destruction */}
      {showRelockPrompt && (
        <div className="mb-4 p-3 bg-accent-light border border-accent/20 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-accent flex-shrink-0" />
            <p className="text-sm text-accent font-medium">
              Note unlocked! The password has been removed. Want to set a new password?
            </p>
          </div>
          <div className="flex items-center gap-2 ml-3 flex-shrink-0">
            <button
              onClick={() => {
                setShowRelockPrompt(false);
                setShowSettings(true);
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-primary-btn text-text-inverted rounded-md hover:bg-primary-btn-hover transition-colors duration-fast"
            >
              Lock it
            </button>
            <button
              onClick={() => setShowRelockPrompt(false)}
              className="p-1 rounded-md hover:bg-accent/10 transition-colors duration-fast text-accent"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Note Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2 min-w-0">
          <h1 className="text-lg font-bold text-text-primary truncate">
            /{slug}
          </h1>
          <Tooltip content="Copy URL">
            <button
              onClick={() => {
                navigator.clipboard
                  .writeText(`${window.location.origin}/${slug}`)
                  .then(() => toast.success("URL copied"))
                  .catch(() => toast.error("Failed to copy"));
              }}
              className="flex-shrink-0 p-1.5 rounded-md hover:bg-hover transition-colors duration-fast text-text-tertiary hover:text-text-primary"
            >
              <Copy className="w-4 h-4" />
            </button>
          </Tooltip>
        </div>

        <div className="flex items-center gap-2">
          {/* Status indicators */}
          {isReadOnly && (
            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-blue-50 text-blue-600 rounded-md">
              <Eye className="w-3 h-3" />
              Read only
            </span>
          )}
          {isPasswordProtected && (
            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-warning-light text-warning rounded-md">
              <Lock className="w-3 h-3" />
              Protected
            </span>
          )}

          {/* Settings button */}
          <Tooltip content="Note settings">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 rounded-md hover:bg-hover transition-colors duration-fast text-text-secondary hover:text-text-primary"
            >
              <Settings className="w-4.5 h-4.5" />
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <NoteSettingsPanel
          slug={slug}
          noteId={noteId}
          isReadOnly={isReadOnly}
          isPasswordProtected={isPasswordProtected}
          onReadOnlyChange={setIsReadOnly}
          onPasswordChange={setIsPasswordProtected}
          onUnlockPassword={verifyNotePassword}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Unified Editor */}
      <UnifiedEditor
        noteId={noteId}
        initialContent={unlockedContent}
        permission={permission}
        isPasswordProtected={isPasswordProtected}
        slug={slug}
        namespace="public"
        onSaveStatus={setSaveStatus}
        onNoteIdChange={setNoteId}
      />

      {/* Sponsored rectangle — below the note */}
      <RectangleAd />
    </div>
  );
}

function NoteSettingsPanel({
  slug,
  noteId,
  isReadOnly,
  isPasswordProtected,
  onReadOnlyChange,
  onPasswordChange,
  onUnlockPassword,
  onClose,
}) {
  const [newPassword, setNewPassword] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [unlockPassword, setUnlockPassword] = useState("");
  const [unlockLoading, setUnlockLoading] = useState(false);
  const [unlockModalOpen, setUnlockModalOpen] = useState(false);
  const [pendingSettingsAction, setPendingSettingsAction] = useState(null);

  const requestSettingsUnlock = (action) => {
    setPendingSettingsAction(action);
    setUnlockPassword("");
    setUnlockModalOpen(true);
  };

  const toggleReadOnly = async ({ skipUnlock = false } = {}) => {
    if (isPasswordProtected && !skipUnlock) {
      requestSettingsUnlock("toggle-read-only");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/notes/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, namespace: "public", isReadOnly: !isReadOnly }),
      });
      if (res.ok) {
        onReadOnlyChange(!isReadOnly);
        toast.success(isReadOnly ? "Note is now editable" : "Note is now read-only");
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data?.message || "Failed to update");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  const setPasswordProtection = async () => {
    if (!newPassword.trim()) {
      toast.error("Password required");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/notes/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, namespace: "public", password: newPassword }),
      });
      if (res.ok) {
        onPasswordChange(true);
        setNewPassword("");
        toast.success("Password set");
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data?.message || "Failed to set password");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  const removePassword = async ({ skipUnlock = false } = {}) => {
    if (isPasswordProtected && !skipUnlock) {
      requestSettingsUnlock("remove-password");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/notes/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, namespace: "public", removePassword: true }),
      });
      if (res.ok) {
        onPasswordChange(false);
        toast.success("Password removed");
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data?.message || "Failed to remove password");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  const setExpiry = async ({ skipUnlock = false } = {}) => {
    if (!expiryDate) {
      toast.error("Select a date");
      return;
    }

    if (isPasswordProtected && !skipUnlock) {
      requestSettingsUnlock("set-expiry");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/notes/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          namespace: "public",
          expiresAt: new Date(expiryDate).toISOString(),
        }),
      });
      if (res.ok) {
        toast.success("Expiry set");
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data?.message || "Failed to set expiry");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  const submitSettingsUnlock = async (e) => {
    e.preventDefault();
    if (!unlockPassword.trim()) {
      toast.error("Password required");
      return;
    }

    setUnlockLoading(true);
    try {
      const result = await onUnlockPassword(unlockPassword);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      setUnlockModalOpen(false);
      setUnlockPassword("");
      const action = pendingSettingsAction;
      setPendingSettingsAction(null);

      if (action === "remove-password") {
        onPasswordChange(false);
        toast.success("Password removed");
        return;
      }

      toast.success("Settings unlocked");

      if (action === "toggle-read-only") {
        await toggleReadOnly({ skipUnlock: true });
      } else if (action === "set-expiry") {
        await setExpiry({ skipUnlock: true });
      }
    } catch {
      toast.error("Network error");
    } finally {
      setUnlockLoading(false);
    }
  };

  return (
    <>
      <div className="mb-5 p-5 bg-surface rounded-xl border border-border-default shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-text-primary">
          Note Settings
        </h2>
        <button
          onClick={onClose}
          className="p-1 rounded-md hover:bg-hover transition-colors duration-fast text-text-tertiary"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-4">
        {/* Read-only toggle */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-text-primary">Read-only</p>
            <p className="text-xs text-text-tertiary">
              When enabled, no one can edit this note
            </p>
          </div>
          <button
            onClick={toggleReadOnly}
            disabled={loading || unlockLoading}
            className={`relative w-10 h-6 rounded-full transition-colors duration-fast flex-shrink-0 ${
              isReadOnly ? "bg-accent" : "bg-muted-bg"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-surface rounded-full shadow transition-transform duration-fast ${
                isReadOnly ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Password protection */}
        <div className="border-t border-border-default pt-4">
          <p className="text-sm font-medium text-text-primary mb-2">
            Password Protection
          </p>
          {isPasswordProtected ? (
            <div className="space-y-2">
              <p className="text-xs text-text-tertiary">
                Enter the password to unlock settings or remove protection.
              </p>
              <button
                onClick={removePassword}
                disabled={loading || unlockLoading}
                className="px-3 py-1.5 text-xs font-medium text-error bg-error-light rounded-md hover:bg-red-100 transition-colors duration-fast disabled:opacity-50"
              >
                Remove Password
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setPasswordProtection(); }} className="flex gap-2">
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Set a password"
                className="flex-1 px-3 py-1.5 text-sm bg-subtle border border-border-default rounded-md outline-none focus:border-accent text-text-primary placeholder:text-text-tertiary"
              />
              <button
                type="submit"
                disabled={loading || unlockLoading}
                className="px-3 py-1.5 text-xs font-medium bg-primary-btn text-text-inverted rounded-md hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50"
              >
                Set
              </button>
            </form>
          )}
        </div>

        {/* Auto-expiry */}
        <div className="border-t border-border-default pt-4">
          <p className="text-sm font-medium text-text-primary mb-2">
            Auto-Expiry
          </p>
          <form onSubmit={(e) => { e.preventDefault(); setExpiry(); }} className="flex gap-2">
            <input
              type="datetime-local"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="flex-1 px-3 py-1.5 text-sm bg-subtle border border-border-default rounded-md outline-none focus:border-accent text-text-primary"
            />
            <button
              type="submit"
              disabled={loading || unlockLoading}
              className="px-3 py-1.5 text-xs font-medium bg-primary-btn text-text-inverted rounded-md hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50"
            >
              Set
            </button>
          </form>
        </div>
      </div>
      </div>

      <Modal
        isOpen={unlockModalOpen}
        onClose={() => {
          if (!unlockLoading) {
            setUnlockModalOpen(false);
            setPendingSettingsAction(null);
            setUnlockPassword("");
          }
        }}
        title="Enter Password"
      >
        <form onSubmit={submitSettingsUnlock} className="space-y-4">
          <p className="text-sm text-text-secondary">
            This note is password protected. Enter the password to change settings.
          </p>
          <input
            type="password"
            value={unlockPassword}
            onChange={(e) => setUnlockPassword(e.target.value)}
            placeholder="Enter password"
            className="w-full px-3.5 py-2.5 text-sm bg-subtle border border-border-default rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-focus-ring text-text-primary placeholder:text-text-tertiary"
            autoFocus
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setUnlockModalOpen(false);
                setPendingSettingsAction(null);
                setUnlockPassword("");
              }}
              disabled={unlockLoading}
              className="px-3 py-2 text-sm font-medium text-text-secondary rounded-md hover:bg-hover transition-colors duration-fast disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={unlockLoading}
              className="px-3 py-2 text-sm font-semibold bg-primary-btn text-text-inverted rounded-md hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50 flex items-center gap-2"
            >
              {unlockLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              Unlock
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
