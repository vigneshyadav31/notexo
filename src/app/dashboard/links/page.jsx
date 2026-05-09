"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Link as LinkIcon,
  Trash2,
  Copy,
  Loader2,
  Clock,
  ExternalLink,
  Eye,
  Edit3,
} from "lucide-react";
import toast from "react-hot-toast";

export default function LinksPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/dashboard/links");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) fetchLinks();
  }, [session]);

  const fetchLinks = useCallback(async () => {
    try {
      const res = await fetch("/api/share");
      if (res.ok) {
        const data = await res.json();
        // Auto-cleanup done server-side; show only live links
        setLinks(data.links?.filter((l) => !l.isRevoked) || []);
      }
    } catch {
      toast.error("Failed to load links");
    } finally {
      setLoading(false);
    }
  }, []);

  const revokeLink = useCallback(async (token) => {
    try {
      const res = await fetch(`/api/share/${token}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Link revoked");
        setLinks((prev) => prev.filter((l) => l.token !== token));
      } else {
        toast.error("Failed to revoke");
      }
    } catch {
      toast.error("Network error");
    }
  }, []);

  const copyLink = useCallback((token) => {
    const url = `${window.location.origin}/u/${token}`;
    navigator.clipboard
      .writeText(url)
      .then(() => toast.success("Link copied"))
      .catch(() => toast.error("Failed to copy"));
  }, []);

  const togglePermission = useCallback(async (link) => {
    const newPermission = link.permission === "edit" ? "view" : "edit";
    try {
      const res = await fetch(`/api/share/${link.token}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permission: newPermission }),
      });
      if (res.ok) {
        setLinks((prev) =>
          prev.map((l) =>
            l.token === link.token ? { ...l, permission: newPermission } : l
          )
        );
        toast.success(`Permission set to ${newPermission}`);
      } else {
        toast.error("Failed to update permission");
      }
    } catch {
      toast.error("Network error");
    }
  }, []);

  if (status === "loading" || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-text-tertiary" />
      </div>
    );
  }

  return (
    <div className="max-w-page mx-auto px-5 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-text-primary mb-6">
        Share Links
      </h1>

      {links.length === 0 ? (
        <div className="text-center py-16 bg-surface rounded-xl border border-border-default">
          <div className="w-14 h-14 rounded-2xl bg-subtle flex items-center justify-center mx-auto mb-4">
            <LinkIcon className="w-7 h-7 text-text-tertiary" />
          </div>
          <p className="text-text-secondary">No active share links</p>
          <p className="text-sm text-text-tertiary mt-1">
            Create share links from the sharing panel on your notes
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {links.map((link) => (
            <div
              key={link.token}
              className="bg-surface rounded-xl border border-border-default p-4 sm:p-5"
            >
              {/* Top row */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2 min-w-0 flex-wrap">
                  <LinkIcon className="w-4 h-4 text-text-tertiary flex-shrink-0" />
                  <code className="text-sm font-mono text-text-primary">
                    /u/{link.token.slice(0, 12)}…
                  </code>
                  {/* Permission toggle badge */}
                  <button
                    onClick={() => togglePermission(link)}
                    className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border transition-colors duration-fast ${
                      link.permission === "edit"
                        ? "bg-accent-light text-accent border-accent/20 hover:bg-accent/10"
                        : "bg-subtle text-text-secondary border-border-default hover:bg-hover"
                    }`}
                  >
                    {link.permission === "edit" ? (
                      <Edit3 className="w-3 h-3" />
                    ) : (
                      <Eye className="w-3 h-3" />
                    )}
                    {link.permission}
                  </button>
                </div>
              </div>

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-text-tertiary mb-4">
                <span>
                  Note:{" "}
                  <span className="font-medium text-text-secondary">
                    {link.noteSlug || "—"}
                  </span>
                </span>
                {link.expiresAt ? (
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Expires: {new Date(link.expiresAt).toLocaleDateString()}
                  </span>
                ) : (
                  <span className="text-text-tertiary">No expiry</span>
                )}
                <span>
                  Created: {new Date(link.createdAt).toLocaleDateString()}
                </span>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => copyLink(link.token)}
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-subtle border border-border-default rounded-md hover:bg-hover transition-colors duration-fast text-text-primary"
                >
                  <Copy className="w-3 h-3" />
                  Copy URL
                </button>
                <a
                  href={`/u/${link.token}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-subtle border border-border-default rounded-md hover:bg-hover transition-colors duration-fast text-text-primary"
                >
                  <ExternalLink className="w-3 h-3" />
                  Open
                </a>
                <button
                  onClick={() => revokeLink(link.token)}
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-error-light text-error rounded-md hover:bg-red-100 transition-colors duration-fast"
                >
                  <Trash2 className="w-3 h-3" />
                  Revoke
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
