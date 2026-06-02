"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  Loader2,
  ExternalLink,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";

export default function SharedWithMeClient() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/dashboard/shared-with-me");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) fetchSharedNotes();
  }, [session]);

  const fetchSharedNotes = async () => {
    try {
      const res = await fetch("/api/notes/shared-with-me");
      if (res.ok) {
        const data = await res.json();
        setNotes(data.notes || []);
      }
    } catch {
      toast.error("Failed to load shared notes");
    } finally {
      setLoading(false);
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
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-text-primary">
          Shared With Me
        </h1>
        <Link
          href="/dashboard"
          className="text-sm text-text-secondary hover:text-text-primary transition-colors"
        >
          ← Dashboard
        </Link>
      </div>

      {notes.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-14 h-14 rounded-2xl bg-subtle flex items-center justify-center mx-auto mb-4">
            <Users className="w-7 h-7 text-text-tertiary" />
          </div>
          <p className="text-text-secondary mb-1">No shared notes</p>
          <p className="text-sm text-text-tertiary">
            Notes shared with you by other users will appear here
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <div
              key={note.noteId}
              className="bg-surface rounded-xl border border-border-default hover:border-accent/20 hover:shadow-md transition-all duration-normal p-5"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-sm font-semibold text-text-primary truncate">
                  {note.slug}
                </h3>
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    note.permission === "edit"
                      ? "bg-accent-light text-accent"
                      : "bg-hover text-text-secondary"
                  }`}
                >
                  {note.permission}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-text-tertiary mb-4">
                <span>by @{note.ownerUsername}</span>
                {note.expiresAt && (
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Expires {new Date(note.expiresAt).toLocaleDateString()}
                  </span>
                )}
              </div>

              <Link
                href={`/@${note.ownerUsername}/${note.slug}`}
                className="flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium bg-subtle border border-border-default rounded-md hover:bg-hover transition-colors duration-fast text-text-primary"
              >
                <ExternalLink className="w-3 h-3" />
                Open
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
