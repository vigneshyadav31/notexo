"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Inbox,
  Check,
  X,
  Loader2,
  Clock,
  User,
  Shield,
  ChevronDown,
} from "lucide-react";
import toast from "react-hot-toast";

const STATUS_CLASSES = {
  pending: "bg-warning-light text-warning",
  approved: "bg-success-light text-success",
  rejected: "bg-error-light text-error",
  revoked: "bg-muted-bg text-text-tertiary",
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

  const handleResolve = useCallback(async (requestId, action, permission = "view") => {
    try {
      const res = await fetch(`/api/access-requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, permission }),
      });
      if (res.ok) {
        const messages = {
          approve: "Access granted",
          reject: "Request rejected",
          revoke: "Access revoked",
        };
        toast.success(messages[action] || "Done");
        fetchRequests();
      } else {
        toast.error("Failed to process request");
      }
    } catch {
      toast.error("Network error");
    }
  }, [fetchRequests]);

  const handlePermissionToggle = useCallback(async (req) => {
    const newPermission = req.resolvedPermission === "edit" ? "view" : "edit";
    try {
      const res = await fetch(`/api/notes/${req.noteId}/shared-with`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: req.requestedBy, permission: newPermission }),
      });
      if (res.ok) {
        setRequests((prev) =>
          prev.map((r) =>
            r._id === req._id ? { ...r, resolvedPermission: newPermission } : r
          )
        );
        toast.success(`Permission updated to ${newPermission}`);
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

  const pendingRequests = requests.filter((r) => r.status === "pending");
  const resolvedRequests = requests.filter((r) => r.status !== "pending");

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
              <RequestCard
                key={req._id}
                req={req}
                onResolve={handleResolve}
                onPermissionToggle={handlePermissionToggle}
              />
            ))}
          </div>
        )}
      </section>

      {/* Resolved */}
      {resolvedRequests.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-3">
            Resolved ({resolvedRequests.length})
          </h2>
          <div className="space-y-3">
            {resolvedRequests.map((req) => (
              <RequestCard
                key={req._id}
                req={req}
                onResolve={handleResolve}
                onPermissionToggle={handlePermissionToggle}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function RequestCard({ req, onResolve, onPermissionToggle }) {
  const isPending = req.status === "pending";
  const isApproved = req.status === "approved";

  return (
    <div className="bg-surface rounded-xl border border-border-default p-4 sm:p-5">
      {/* Top row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <User className="w-4 h-4 text-text-tertiary flex-shrink-0" />
          <span className="text-sm font-semibold text-text-primary truncate">
            @{req.requestedByUsername || "Unknown"}
          </span>
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded capitalize flex-shrink-0 ${
              STATUS_CLASSES[req.status] || "bg-subtle text-text-secondary"
            }`}
          >
            {req.status}
          </span>
        </div>
        {isApproved && req.resolvedPermission && (
          <button
            onClick={() => onPermissionToggle(req)}
            className={`flex-shrink-0 text-xs font-medium px-2.5 py-1 rounded-full border transition-colors duration-fast ${
              req.resolvedPermission === "edit"
                ? "bg-accent-light text-accent border-accent/20 hover:bg-accent/10"
                : "bg-subtle text-text-secondary border-border-default hover:bg-hover"
            }`}
          >
            {req.resolvedPermission === "edit" ? "✏️ Edit" : "👁 View"}
          </button>
        )}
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

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2">
        {isPending && (
          <>
            <button
              onClick={() => onResolve(req._id, "approve", "view")}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-success-light text-success rounded-md hover:bg-green-100 transition-colors duration-fast"
            >
              <Check className="w-3.5 h-3.5" />
              Grant View
            </button>
            <button
              onClick={() => onResolve(req._id, "approve", "edit")}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-accent-light text-accent rounded-md hover:bg-purple-100 transition-colors duration-fast"
            >
              <Check className="w-3.5 h-3.5" />
              Grant Edit
            </button>
            <button
              onClick={() => onResolve(req._id, "reject")}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-error-light text-error rounded-md hover:bg-red-100 transition-colors duration-fast"
            >
              <X className="w-3.5 h-3.5" />
              Reject
            </button>
          </>
        )}
        {isApproved && (
          <button
            onClick={() => onResolve(req._id, "revoke")}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-error-light text-error rounded-md hover:bg-red-100 transition-colors duration-fast"
          >
            <Shield className="w-3.5 h-3.5" />
            Revoke Access
          </button>
        )}
      </div>
    </div>
  );
}
