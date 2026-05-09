"use client";

import { useState, useEffect, useCallback } from "react";
import { Check, X as XIcon, Loader2, UserCheck, Clock } from "lucide-react";
import toast from "react-hot-toast";

export default function AccessRequestList({ noteId }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = useCallback(async () => {
    if (!noteId) return;
    try {
      const res = await fetch(`/api/access-requests?noteId=${noteId}`);
      if (res.ok) {
        const data = await res.json();
        setRequests(data.requests || []);
      }
    } catch {
      /* silent */
    } finally {
      setLoading(false);
    }
  }, [noteId]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleRequest = async (requestId, action, permission, expiry) => {
    try {
      const res = await fetch(`/api/access-requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          permission: permission || "view",
          expiresAt: expiry ? new Date(expiry).toISOString() : null,
        }),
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
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="w-4 h-4 animate-spin text-text-tertiary" />
      </div>
    );
  }

  const pendingRequests = requests.filter((r) => r.status === "pending");

  if (pendingRequests.length === 0) {
    return (
      <p className="text-sm text-text-tertiary text-center py-3">
        No pending requests
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {pendingRequests.map((req) => (
        <RequestCard
          key={req._id}
          request={req}
          onApprove={(permission, expiry) =>
            handleRequest(req._id, "approve", permission, expiry)
          }
          onReject={() => handleRequest(req._id, "reject")}
        />
      ))}
    </div>
  );
}

function RequestCard({ request, onApprove, onReject }) {
  const [permission, setPermission] = useState("view");
  const [expiry, setExpiry] = useState("");
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-subtle rounded-lg border border-border-default overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-full bg-accent-light flex items-center justify-center flex-shrink-0">
            <UserCheck className="w-3.5 h-3.5 text-accent" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-text-primary truncate">
              @{request.requestedByUsername || "user"}
            </p>
            <p className="text-xs text-text-tertiary flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {new Date(request.requestedAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          {!expanded ? (
            <>
              <button
                onClick={() => setExpanded(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-success-light text-success rounded-md hover:bg-green-100 transition-colors duration-fast"
              >
                <Check className="w-3 h-3" />
                Approve
              </button>
              <button
                onClick={onReject}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-error-light text-error rounded-md hover:bg-red-100 transition-colors duration-fast"
              >
                <XIcon className="w-3 h-3" />
                Reject
              </button>
            </>
          ) : (
            <button
              onClick={() => setExpanded(false)}
              className="text-xs text-text-tertiary hover:text-text-primary"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {expanded && (
        <div className="px-3 pb-3 pt-1 border-t border-border-default space-y-2">
          <div className="flex gap-2">
            <select
              value={permission}
              onChange={(e) => setPermission(e.target.value)}
              className="flex-1 appearance-none px-3 py-1.5 text-sm bg-surface border border-border-default rounded-md outline-none focus:border-accent text-text-primary cursor-pointer"
            >
              <option value="view">View only</option>
              <option value="edit">Can edit</option>
            </select>
            <input
              type="datetime-local"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              className="flex-1 px-3 py-1.5 text-sm bg-surface border border-border-default rounded-md outline-none focus:border-accent text-text-primary"
            />
          </div>
          <button
            onClick={() => onApprove(permission, expiry)}
            className="w-full py-2 text-sm font-medium bg-primary-btn text-text-inverted rounded-md hover:bg-primary-btn-hover transition-colors duration-fast"
          >
            Grant access
          </button>
        </div>
      )}
    </div>
  );
}
