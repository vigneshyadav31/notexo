"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  FileText,
  Globe,
  Lock,
  Trash2,
  ExternalLink,
  Loader2,
  Clock,
  Link as LinkIcon,
  Inbox,
  Users,
  CreditCard,
} from "lucide-react";
import toast from "react-hot-toast";
import ConfirmAction from "@/components/ui/ConfirmAction";
import UpgradeModal from "@/components/payments/UpgradeModal";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newSlug, setNewSlug] = useState("");
  const [creating, setCreating] = useState(false);
  const [upgradeFeature, setUpgradeFeature] = useState(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/dashboard");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchNotes();
    }
  }, [session]);

  const fetchNotes = async () => {
    try {
      const res = await fetch("/api/notes?owned=true");
      if (res.ok) {
        const data = await res.json();
        setNotes(data.notes || []);
      }
    } catch {
      toast.error("Failed to load notes");
    } finally {
      setLoading(false);
    }
  };

  const createNote = async () => {
    const slug = newSlug.trim().toLowerCase();
    if (!slug) {
      toast.error("Enter a slug for your note");
      return;
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(slug)) {
      toast.error("Only letters, numbers, hyphens, and underscores");
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          namespace: "private",
          content: { type: "doc", content: [{ type: "paragraph" }] },
          createPrivate: true,
        }),
      });
      if (res.ok) {
        toast.success("Note created");
        setNewSlug("");
        fetchNotes();
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to create note");
        if (data.upgradeRequired) {
          setUpgradeFeature(data.feature || "private_notes");
          return;
        }
      }
    } catch {
      toast.error("Network error");
    } finally {
      setCreating(false);
    }
  };

  const deleteNote = async (noteId) => {
    try {
      const res = await fetch(`/api/notes/${noteId}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Note deleted");
        setNotes((prev) => prev.filter((n) => n._id !== noteId));
      } else {
        toast.error("Failed to delete");
      }
    } catch {
      toast.error("Network error");
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-text-tertiary" />
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="max-w-page mx-auto px-5 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
          <p className="text-sm text-text-secondary mt-1">
            Welcome back, @{session.user.username}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/requests"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary bg-surface border border-border-default rounded-lg hover:bg-hover transition-colors duration-fast"
          >
            <Inbox className="w-4 h-4" />
            Requests
          </Link>
          <Link
            href="/dashboard/shared-with-me"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary bg-surface border border-border-default rounded-lg hover:bg-hover transition-colors duration-fast"
          >
            <Users className="w-4 h-4" />
            Shared
          </Link>
          <Link
            href="/dashboard/links"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary bg-surface border border-border-default rounded-lg hover:bg-hover transition-colors duration-fast"
          >
            <LinkIcon className="w-4 h-4" />
            Links
          </Link>
        </div>
          <Link
            href="/dashboard/billing"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary bg-surface border border-border-default rounded-lg hover:bg-hover transition-colors duration-fast"
          >
            <CreditCard className="w-4 h-4" />
            Billing
          </Link>
      </div>

      {/* Create New Note */}
      <div className="bg-surface rounded-xl border border-border-default shadow-sm p-5 mb-6">
        <h2 className="text-sm font-semibold text-text-primary mb-3">
          Create Private Note
        </h2>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex items-center w-full min-w-0 sm:flex-1 bg-subtle border border-border-default rounded-lg px-3">
            <span className="min-w-0 max-w-[55%] sm:max-w-none truncate text-sm text-text-tertiary whitespace-nowrap">
              /@{session.user.username}/
            </span>
            <input
              type="text"
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              placeholder="note-name"
              className="plain-text-input min-w-0 flex-1 py-2.5 text-sm bg-transparent outline-none focus-visible:outline-none focus-visible:ring-0 text-text-primary placeholder:text-text-tertiary"
              onKeyDown={(e) => {
                if (e.key === "Enter") createNote();
              }}
            />
          </div>
          <button
            onClick={createNote}
            disabled={creating}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50"
          >
            {creating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            Create
          </button>
        </div>
      </div>

      {/* Notes List */}
      {notes.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-14 h-14 rounded-2xl bg-subtle flex items-center justify-center mx-auto mb-4">
            <FileText className="w-7 h-7 text-text-tertiary" />
          </div>
          <p className="text-text-secondary mb-1">No notes yet</p>
          <p className="text-sm text-text-tertiary">
            Create your first private note above
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <div
              key={note._id}
              className="bg-surface rounded-xl border border-border-default hover:border-accent/20 hover:shadow-md transition-all duration-normal p-5 group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-text-tertiary flex-shrink-0" />
                  <h3 className="text-sm font-semibold text-text-primary truncate">
                    {note.slug}
                  </h3>
                </div>
                <div className="flex items-center gap-1">
                  {note.visibility === "public" ? (
                    <Globe className="w-3.5 h-3.5 text-success" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-warning" />
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs text-text-tertiary mb-4">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(note.updatedAt).toLocaleDateString()}
                </span>
                <span className="capitalize">{note.namespace}</span>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={
                    note.namespace === "private"
                      ? `/@${session.user.username}/${note.slug}`
                      : `/${note.slug}`
                  }
                  className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium bg-subtle border border-border-default rounded-md hover:bg-hover transition-colors duration-fast text-text-primary"
                >
                  <ExternalLink className="w-3 h-3" />
                  Open
                </Link>
                <ConfirmAction
                  onConfirm={() => deleteNote(note._id)}
                  className="p-1.5 rounded-md text-text-tertiary hover:text-error hover:bg-error-light transition-colors duration-fast opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </ConfirmAction>
              </div>
            </div>
          ))}
        </div>
      )}
      <UpgradeModal
        isOpen={Boolean(upgradeFeature)}
        onClose={() => setUpgradeFeature(null)}
        feature={upgradeFeature || "private_notes"}
      />
    </div>
  );
}
