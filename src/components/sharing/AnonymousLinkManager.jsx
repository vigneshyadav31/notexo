"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Link as LinkIcon,
  Copy,
  Trash2,
  Plus,
  Loader2,
  ChevronDown,
  ExternalLink,
} from "lucide-react";
import toast from "react-hot-toast";
import UpgradeModal from "@/components/payments/UpgradeModal";
import Tooltip from "@/components/ui/Tooltip";
import ConfirmAction from "@/components/ui/ConfirmAction";

export default function AnonymousLinkManager({ noteId }) {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newPermission, setNewPermission] = useState("view");
  const [newExpiry, setNewExpiry] = useState("");
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  const fetchLinks = useCallback(async () => {
    if (!noteId) return;
    try {
      const res = await fetch(`/api/share?noteId=${noteId}`);
      if (res.ok) {
        const data = await res.json();
        setLinks(data.links || []);
      }
    } catch {
      /* silent */
    } finally {
      setLoading(false);
    }
  }, [noteId]);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  const createLink = async () => {
    setCreating(true);
    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noteId,
          permission: newPermission,
          expiresAt: newExpiry ? new Date(newExpiry).toISOString() : null,
        }),
      });
      if (res.ok) {
        toast.success("Link created");
        setNewExpiry("");
        setShowCreate(false);
        fetchLinks();
      } else {
        const data = await res.json();
        if (data.upgradeRequired) {
          setUpgradeOpen(true);
          return;
        }
        toast.error(data.message || "Failed to create link");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setCreating(false);
    }
  };

  const revokeLink = async (token) => {
    try {
      const res = await fetch(`/api/share/${token}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Link revoked");
        fetchLinks();
      } else {
        toast.error("Failed to revoke");
      }
    } catch {
      toast.error("Network error");
    }
  };

  const togglePermission = async (token, currentPermission) => {
    const newPerm = currentPermission === "view" ? "edit" : "view";
    // Optimistic update
    setLinks((prev) =>
      prev.map((l) =>
        l.token === token ? { ...l, permission: newPerm } : l
      )
    );
    try {
      const res = await fetch(`/api/share/${token}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permission: newPerm }),
      });
      if (res.ok) {
        toast.success(`Permission changed to ${newPerm}`);
      } else {
        // Revert on failure
        setLinks((prev) =>
          prev.map((l) =>
            l.token === token ? { ...l, permission: currentPermission } : l
          )
        );
        toast.error("Failed to update permission");
      }
    } catch {
      setLinks((prev) =>
        prev.map((l) =>
          l.token === token ? { ...l, permission: currentPermission } : l
        )
      );
      toast.error("Network error");
    }
  };

  const copyLink = (token) => {
    const url = `${window.location.origin}/u/${token}`;
    navigator.clipboard
      .writeText(url)
      .then(() => toast.success("Link copied"))
      .catch(() => toast.error("Failed to copy"));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="w-4 h-4 animate-spin text-text-tertiary" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Existing links */}
      {links.length === 0 && !showCreate && (
        <p className="text-sm text-text-tertiary text-center py-3">
          No anonymous links yet
        </p>
      )}

      {links.map((link) => (
        <LinkRow
          key={link.token}
          link={link}
          onCopy={copyLink}
          onRevoke={revokeLink}
          onTogglePermission={togglePermission}
        />
      ))}

      {/* Create new link */}
      {showCreate ? (
        <div className="p-3 bg-subtle rounded-lg border border-border-default space-y-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <select
                value={newPermission}
                onChange={(e) => setNewPermission(e.target.value)}
                className="w-full appearance-none pl-3 pr-8 py-2 text-sm bg-surface border border-border-default rounded-lg outline-none focus:border-accent text-text-primary cursor-pointer"
              >
                <option value="view">View only</option>
                <option value="edit">Can edit</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-tertiary pointer-events-none" />
            </div>
          </div>
          <input
            type="datetime-local"
            value={newExpiry}
            onChange={(e) => setNewExpiry(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-surface border border-border-default rounded-lg outline-none focus:border-accent text-text-primary"
            placeholder="Expiry (optional)"
          />
          <div className="flex gap-2">
            <button
              onClick={() => setShowCreate(false)}
              className="flex-1 px-3 py-2 text-sm font-medium text-text-secondary bg-surface border border-border-default rounded-lg hover:bg-hover transition-colors duration-fast"
            >
              Cancel
            </button>
            <button
              onClick={createLink}
              disabled={creating}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50"
            >
              {creating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ExternalLink className="w-4 h-4" />
              )}
              Create
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowCreate(true)}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-medium text-text-secondary bg-subtle border border-dashed border-border-default rounded-lg hover:bg-hover hover:border-accent/30 transition-all duration-fast"
        >
          <Plus className="w-4 h-4" />
          Create anonymous link
        </button>
      )}
      <UpgradeModal
        isOpen={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        feature="share_links"
      />
    </div>
  );
}

function LinkRow({ link, onCopy, onRevoke, onTogglePermission }) {
  return (
    <div className="flex items-center justify-between px-3 py-2.5 bg-subtle rounded-lg border border-border-default">
      <div className="flex items-center gap-2 min-w-0">
        <LinkIcon className="w-3.5 h-3.5 text-text-tertiary flex-shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-medium text-text-primary truncate">
            /u/{link.token.slice(0, 8)}...
          </p>
          <div className="flex items-center gap-2 text-xs text-text-tertiary">
            {!link.isRevoked && (
              <Tooltip content="Click to toggle permission">
                <button
                  onClick={() => onTogglePermission(link.token, link.permission)}
                  className={`capitalize font-medium px-1.5 py-0.5 rounded transition-colors duration-fast cursor-pointer ${
                    link.permission === "edit"
                      ? "bg-accent-light text-accent hover:bg-accent/20"
                      : "bg-subtle text-text-secondary hover:bg-hover"
                  }`}
                >
                  {link.permission}
                </button>
              </Tooltip>
            )}
            {link.expiresAt && (
              <span>
                Expires{" "}
                {new Date(link.expiresAt).toLocaleDateString()}
              </span>
            )}
            {link.isRevoked && (
              <span className="text-error font-medium">Revoked</span>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        <Tooltip content="Copy link">
          <button
            onClick={() => onCopy(link.token)}
            className="p-1.5 rounded-md hover:bg-hover transition-colors duration-fast text-text-tertiary hover:text-text-primary"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
        </Tooltip>
        {!link.isRevoked && (
          <Tooltip content="Revoke link">
            <ConfirmAction
              onConfirm={() => onRevoke(link.token)}
              className="p-1.5 rounded-md hover:bg-error-light transition-colors duration-fast text-text-tertiary hover:text-error"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </ConfirmAction>
          </Tooltip>
        )}
      </div>
    </div>
  );
}
