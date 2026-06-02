"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Inbox,
  Check,
  X,
  Loader2,
  Clock,
  User,
  ChevronDown,
} from "lucide-react";
import toast from "react-hot-toast";
import SharedAccessManager from "@/components/sharing/SharedAccessManager";

const STATUS_CLASSES = {
  pending: "bg-warning-light text-warning",
  approved: "bg-success-light text-success",
  rejected: "bg-error-light text-error",
};

export default function RequestsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/dashboard/requests");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) fetchRequests();
  }, [session]);

  const fetchRequests = useCallback(async () => {
    try {
      const res = await fetch("/api/access-requests");
      if (res.ok) {
        const data = await res.json();
        setRequests(data.requests || []);
      }
    } catch {
      toast.error("Failed to load requests");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleResolve = useCallback(async (requestId, action, permission = "view", expiresAt = null) => {
    try {
      const body = { action, permission };
      if (expiresAt) body.expiresAt = expiresAt;

      const res = await fetch(`/api/access-requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        toast.success(action === "approve" ? "Access granted" : "Request rejected");
        fetchRequests();
      } else {
        toast.error("Failed to process request");
      }
    } catch {
      toast.error("Network error");
    }
  }, [fetchRequests]);

  const pendingRequests = useMemo(() => requests.filter((r) => r.status === "pending"), [requests]);
  const rejectedRequests = useMemo(() => requests.filter((r) => r.status === "rejected"), [requests]);

  // Group approved requests by note so each note's granted users render in one
  // unified SharedAccessManager (toggle permission / edit expiry / revoke).
  const approvedByNote = useMemo(() => {
    const groups = new Map();
    for (const r of requests) {
      if (r.status !== "approved") continue;
      if (!groups.has(r.noteId)) {
        groups.set(r.noteId, { noteId: r.noteId, noteSlug: r.noteSlug, entries: [] });
      }
      groups.get(r.noteId).entries.push({
        userId: r.requestedBy,
        username: r.requestedByUsername,
        permission: r.resolvedPermission || "view",
        source: "approval",
        expiresAt: r.resolvedExpiry || null,
      });
    }
    return Array.from(groups.values());
  }, [requests]);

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
        Access Requests
      </h1>

      {/* Pending */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-3">
          Pending ({pendingRequests.length})
        </h2>
        {pendingRequests.length === 0 ? (
          <div className="text-center py-10 bg-surface rounded-xl border border-border-default">
            <Inbox className="w-7 h-7 text-text-tertiary mx-auto mb-2" />
            <p className="text-sm text-text-secondary">No pending requests</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingRequests.map((req) => (
              <PendingRequestCard
                key={req._id}
                req={req}
                onResolve={handleResolve}
              />
            ))}
          </div>
        )}
      </section>

      {/* Approved — fully manageable (toggle permission, edit expiry, revoke) */}
      {approvedByNote.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-3">
            Approved
          </h2>
          <div className="space-y-4">
            {approvedByNote.map((group) => (
              <div
                key={group.noteId}
                className="bg-surface rounded-xl border border-border-default p-4 sm:p-5"
              >
                <p className="text-xs text-text-tertiary mb-3">
                  Note:{" "}
                  <span className="font-medium text-text-secondary">
                    {group.noteSlug || group.noteId}
                  </span>
                </p>
                <SharedAccessManager
                  noteId={group.noteId}
                  sharedWith={group.entries}
                  onUpdate={fetchRequests}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Rejected */}
      {rejectedRequests.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-3">
            Rejected ({rejectedRequests.length})
          </h2>
          <div className="space-y-3">
            {rejectedRequests.map((req) => (
              <div
                key={req._id}
                className="bg-surface rounded-xl border border-border-default p-4 sm:p-5"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <User className="w-4 h-4 text-text-tertiary flex-shrink-0" />
                  <span className="text-sm font-semibold text-text-primary truncate">
                    @{req.requestedByUsername || "Unknown"}
                  </span>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded capitalize flex-shrink-0 ${STATUS_CLASSES.rejected}`}>
                    rejected
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-text-tertiary mt-2">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(req.requestedAt).toLocaleString()}
                  </span>
                  <span>
                    Note: <span className="font-medium text-text-secondary">{req.noteSlug || req.noteId}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function PendingRequestCard({ req, onResolve }) {
  const [selectedPermission, setSelectedPermission] = useState("view");
  const [expiry, setExpiry] = useState("");

  return (
    <div className="bg-surface rounded-xl border border-border-default p-4 sm:p-5">
      {/* Top row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <User className="w-4 h-4 text-text-tertiary flex-shrink-0" />
          <span className="text-sm font-semibold text-text-primary truncate">
            @{req.requestedByUsername || "Unknown"}
          </span>
          <span className={`text-xs font-medium px-2 py-0.5 rounded capitalize flex-shrink-0 ${STATUS_CLASSES.pending}`}>
            pending
          </span>
        </div>
      </div>

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-text-tertiary mb-4">
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {new Date(req.requestedAt).toLocaleString()}
        </span>
        <span>
          Note:{" "}
          <span className="font-medium text-text-secondary">
            {req.noteSlug || req.noteId}
          </span>
        </span>
      </div>

      {/* Permission + Expiry selectors */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <div className="relative">
          <select
            value={selectedPermission}
            onChange={(e) => setSelectedPermission(e.target.value)}
            className="appearance-none pl-3 pr-7 py-1.5 text-xs font-medium bg-subtle border border-border-default rounded-md outline-none focus:border-accent text-text-primary cursor-pointer"
          >
            <option value="view">View</option>
            <option value="edit">Edit</option>
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-text-tertiary pointer-events-none" />
        </div>
        <input
          type="datetime-local"
          value={expiry}
          onChange={(e) => setExpiry(e.target.value)}
          className="px-2.5 py-1.5 text-xs bg-subtle border border-border-default rounded-md outline-none focus:border-accent text-text-primary"
          placeholder="Expiry"
        />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => onResolve(req._id, "approve", selectedPermission, expiry ? new Date(expiry).toISOString() : null)}
          className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-success-light text-success rounded-md hover:bg-green-100 transition-colors duration-fast"
        >
          <Check className="w-3.5 h-3.5" />
          Approve
        </button>
        <button
          onClick={() => onResolve(req._id, "reject")}
          className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-error-light text-error rounded-md hover:bg-red-100 transition-colors duration-fast"
        >
          <X className="w-3.5 h-3.5" />
          Reject
        </button>
      </div>
    </div>
  );
}
