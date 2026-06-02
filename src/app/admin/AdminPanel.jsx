"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Search,
  Trash2,
  Loader2,
  Users,
  ChevronLeft,
  ChevronRight,
  FileText,
  Shield,
  Mail,
  MessageSquare,
  Unlock,
  XCircle,
  ExternalLink,
  HelpCircle,
  CreditCard,
} from "lucide-react";
import ConfirmAction from "@/components/ui/ConfirmAction";
import Tooltip from "@/components/ui/Tooltip";
import toast from "react-hot-toast";

const TABS = [
  { id: "users", label: "Users", icon: Users },
  { id: "feedback", label: "Feedback", icon: MessageSquare },
  { id: "support", label: "Support", icon: HelpCircle },
  { id: "payments", label: "Payments", icon: CreditCard },
];

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState("users");

  return (
    <div className="max-w-page mx-auto px-5 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-accent-light flex items-center justify-center">
          <Shield className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Admin Panel
          </h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-border-default">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors duration-fast ${
                activeTab === tab.id
                  ? "border-accent text-accent"
                  : "border-transparent text-text-secondary hover:text-text-primary"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "users" && <UsersSection />}
      {activeTab === "feedback" && <FeedbackSection />}
      {activeTab === "support" && <SupportSection />}
      {activeTab === "payments" && <PaymentsSection />}
    </div>
  );
}

/* ─── Users Section ───────────────────────────────────────────────── */

function UsersSection() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const debounceRef = useRef(null);

  const fetchUsers = useCallback(async (searchVal, pageVal) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search: searchVal,
        page: String(pageVal),
        limit: "20",
      });
      const res = await fetch(`/api/admin/users?${params}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
        setTotalPages(data.pages || 1);
        setTotal(data.total || 0);
      } else if (res.status === 403) {
        toast.error("Admin access required");
      }
    } catch {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers(search, page);
  }, [page, fetchUsers]);

  const handleSearch = useCallback((val) => {
    setSearch(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      fetchUsers(val, 1);
    }, 400);
  }, [fetchUsers]);

  const deleteUser = useCallback(async (userId) => {
    setDeleting(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("User deleted");
        fetchUsers(search, page);
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to delete user");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setDeleting(null);
    }
  }, [fetchUsers, search, page]);

  return (
    <>
      <p className="text-sm text-text-secondary mb-4">{total} registered users</p>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
        <input
          type="text"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search by username or email..."
          className="w-full pl-9 pr-3 py-2.5 text-sm bg-surface border border-border-default rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-focus-ring text-text-primary placeholder:text-text-tertiary"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-text-tertiary" />
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-16">
          <Users className="w-8 h-8 text-text-tertiary mx-auto mb-3" />
          <p className="text-text-secondary">No users found</p>
        </div>
      ) : (
        <>
          <div className="bg-surface rounded-xl border border-border-default overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border-default bg-subtle">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-text-tertiary uppercase tracking-wider">User</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-text-tertiary uppercase tracking-wider">Email</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-text-tertiary uppercase tracking-wider">Notes</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-text-tertiary uppercase tracking-wider">Verified</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-text-tertiary uppercase tracking-wider">Joined</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user._id}
                      className="border-b border-border-default last:border-b-0 hover:bg-hover/50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-accent-light flex items-center justify-center flex-shrink-0">
                            <span className="text-xs font-medium text-accent">
                              {(user.username || "U")[0].toUpperCase()}
                            </span>
                          </div>
                          <span className="font-medium text-text-primary truncate max-w-[140px]">
                            @{user.username}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 text-text-secondary max-w-[200px]">
                          <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">{user.email}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center gap-1 text-text-secondary">
                          <FileText className="w-3.5 h-3.5" />
                          {user.noteCount}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            user.emailVerified
                              ? "bg-success-light text-success"
                              : "bg-warning-light text-warning"
                          }`}
                        >
                          {user.emailVerified ? "Yes" : "No"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-text-tertiary whitespace-nowrap">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <ConfirmAction
                          onConfirm={() => deleteUser(user._id)}
                          className="p-1.5 rounded-md text-text-tertiary hover:text-error hover:bg-error-light transition-colors duration-fast"
                        >
                          {deleting === user._id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </ConfirmAction>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 text-sm text-text-secondary">
              <span>Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-subtle border border-border-default rounded-md hover:bg-hover disabled:opacity-50 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Prev
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-subtle border border-border-default rounded-md hover:bg-hover disabled:opacity-50 transition-colors"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}

/* ─── Feedback Section ────────────────────────────────────────────── */

const FEEDBACK_TYPE_BADGES = {
  bug: "bg-red-50 text-red-600",
  feature: "bg-blue-50 text-blue-600",
  general: "bg-subtle text-text-secondary",
  domain_whitelist: "bg-warning-light text-warning",
};

const FEEDBACK_TYPE_LABELS = {
  bug: "Bug Report",
  feature: "Feature Request",
  general: "General",
  domain_whitelist: "Domain Whitelist",
};

const FEEDBACK_FILTERS = ["all", "bug", "feature", "general", "domain_whitelist"];

function FeedbackSection() {
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [total, setTotal] = useState(0);

  const fetchFeedback = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/feedback?limit=100");
      if (res.ok) {
        const data = await res.json();
        setFeedback(data.feedback || []);
        setTotal(data.total || 0);
      }
    } catch {
      toast.error("Failed to load feedback");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeedback();
  }, [fetchFeedback]);

  const deleteFeedback = useCallback(async (id) => {
    try {
      const res = await fetch(`/api/admin/feedback/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setFeedback((prev) => prev.filter((f) => f._id !== id));
        setTotal((t) => t - 1);
        toast.success("Feedback deleted");
      } else {
        toast.error("Failed to delete feedback");
      }
    } catch {
      toast.error("Network error");
    }
  }, []);

  const filtered = filter === "all"
    ? feedback
    : feedback.filter((f) => f.type === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-text-tertiary" />
      </div>
    );
  }

  return (
    <>
      <p className="text-sm text-text-secondary mb-4">{total} feedback submissions</p>

      {/* Filter bar */}
      <div className="flex gap-1.5 flex-wrap mb-6">
        {FEEDBACK_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors duration-fast ${
              filter === f
                ? "bg-accent-light text-accent border-accent/30"
                : "bg-subtle text-text-secondary border-border-default hover:bg-hover"
            }`}
          >
            {f === "all" ? "All" : FEEDBACK_TYPE_LABELS[f]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <MessageSquare className="w-8 h-8 text-text-tertiary mx-auto mb-3" />
          <p className="text-text-secondary">No feedback yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item._id}
              className="bg-surface rounded-xl border border-border-default p-4 sm:p-5"
            >
              {/* Type + domain badges */}
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${FEEDBACK_TYPE_BADGES[item.type] || "bg-subtle text-text-secondary"}`}>
                  {FEEDBACK_TYPE_LABELS[item.type] || item.type}
                </span>
                {item.type === "domain_whitelist" && item.domain && (
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
                    {item.domain}
                  </span>
                )}
              </div>

              {/* Message */}
              <p className="text-sm text-text-primary mb-3 line-clamp-3 whitespace-pre-wrap">
                {item.message}
              </p>

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-text-tertiary mb-3">
                {item.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="w-3 h-3" />
                    {item.email}
                  </span>
                )}
                <span>
                  {new Date(item.createdAt).toLocaleDateString("en-US", {
                    month: "short", day: "numeric", year: "numeric",
                    hour: "2-digit", minute: "2-digit",
                  })}
                </span>
              </div>

              {/* Delete */}
              <div className="flex justify-end">
                <Tooltip content="Delete feedback">
                  <ConfirmAction
                    onConfirm={() => deleteFeedback(item._id)}
                    className="p-1.5 rounded-md text-text-tertiary hover:text-error hover:bg-error-light transition-colors duration-fast"
                  >
                    <Trash2 className="w-4 h-4" />
                  </ConfirmAction>
                </Tooltip>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/* ─── Support Requests Section ────────────────────────────────────── */

const SUPPORT_STATUS_BADGES = {
  pending: "bg-warning-light text-warning",
  resolved: "bg-green-50 text-green-600",
  rejected: "bg-red-50 text-red-600",
};

const SUPPORT_FILTERS = ["all", "pending", "resolved", "rejected"];

function SupportSection() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [total, setTotal] = useState(0);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/support/requests?limit=100");
      if (res.ok) {
        const data = await res.json();
        setRequests(data.requests || []);
        setTotal(data.total || 0);
      }
    } catch {
      toast.error("Failed to load support requests");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const filtered = filter === "all"
    ? requests
    : requests.filter((r) => r.status === filter);

  const pendingCount = requests.filter((r) => r.status === "pending").length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-text-tertiary" />
      </div>
    );
  }

  return (
    <>
      <p className="text-sm text-text-secondary mb-4">
        {total} support requests{pendingCount > 0 && (
          <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-warning-light text-warning">
            {pendingCount} pending
          </span>
        )}
      </p>

      {/* Filter bar */}
      <div className="flex gap-1.5 flex-wrap mb-6">
        {SUPPORT_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors duration-fast ${
              filter === f
                ? "bg-accent-light text-accent border-accent/30"
                : "bg-subtle text-text-secondary border-border-default hover:bg-hover"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <HelpCircle className="w-8 h-8 text-text-tertiary mx-auto mb-3" />
          <p className="text-text-secondary">No support requests yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((req) => (
            <SupportRequestCard
              key={req._id}
              req={req}
              onRefresh={fetchRequests}
            />
          ))}
        </div>
      )}
    </>
  );
}

function SupportRequestCard({ req, onRefresh }) {
  const [unlocking, setUnlocking] = useState(false);
  const [unlockNote, setUnlockNote] = useState("Password removed by admin");
  const [actionLoading, setActionLoading] = useState(false);
  const isPending = req.status === "pending";

  const handleUnlock = useCallback(async () => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/support/requests/${req._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unlock", resolution: unlockNote }),
      });
      if (res.ok) {
        toast.success("Note unlocked — password removed");
        onRefresh();
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to unlock note");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setActionLoading(false);
      setUnlocking(false);
    }
  }, [req._id, unlockNote, onRefresh]);

  const handleReject = useCallback(async () => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/support/requests/${req._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reject" }),
      });
      if (res.ok) {
        toast.success("Request rejected");
        onRefresh();
      } else {
        toast.error("Failed to reject request");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setActionLoading(false);
    }
  }, [req._id, onRefresh]);

  const handleDelete = useCallback(async () => {
    try {
      const res = await fetch(`/api/support/requests/${req._id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Request deleted");
        onRefresh();
      } else {
        toast.error("Failed to delete request");
      }
    } catch {
      toast.error("Network error");
    }
  }, [req._id, onRefresh]);

  return (
    <div className="bg-surface rounded-xl border border-border-default p-4 sm:p-5">
      {/* Status + slug */}
      <div className="flex items-center justify-between gap-3 mb-2">
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${SUPPORT_STATUS_BADGES[req.status] || "bg-subtle text-text-secondary"}`}>
          {req.status}
        </span>
        <a
          href={`/${req.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover transition-colors"
        >
          notexo.in/{req.slug}
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Ownership proof */}
      <p className="text-sm text-text-primary mb-3 line-clamp-3 whitespace-pre-wrap">
        {req.ownershipProof}
      </p>

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-text-tertiary mb-3">
        <span className="flex items-center gap-1">
          <Mail className="w-3 h-3" />
          {req.claimantEmail}
        </span>
        <span>
          {new Date(req.createdAt).toLocaleDateString("en-US", {
            month: "short", day: "numeric", year: "numeric",
            hour: "2-digit", minute: "2-digit",
          })}
        </span>
      </div>

      {/* Resolution (for resolved/rejected) */}
      {req.resolution && (
        <div className="bg-subtle rounded-lg px-3 py-2 mb-3">
          <p className="text-xs text-text-tertiary mb-0.5">Resolution:</p>
          <p className="text-sm text-text-secondary">{req.resolution}</p>
        </div>
      )}

      {/* Unlock inline panel */}
      {unlocking && (
        <div className="bg-subtle rounded-lg p-3 mb-3 space-y-2 border border-border-default">
          <p className="text-xs font-medium text-text-secondary">
            Unlocking: <span className="text-text-primary">/{req.slug}</span>
          </p>
          <textarea
            value={unlockNote}
            onChange={(e) => setUnlockNote(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 text-sm bg-surface border border-border-default rounded-lg outline-none focus:border-accent text-text-primary resize-none"
            placeholder="Admin note (optional)"
          />
          <div className="flex gap-2">
            <button
              onClick={handleUnlock}
              disabled={actionLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-primary-btn text-text-inverted rounded-md hover:bg-primary-btn-hover transition-colors disabled:opacity-50"
            >
              {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Unlock className="w-3.5 h-3.5" />}
              Confirm Unlock
            </button>
            <button
              onClick={() => setUnlocking(false)}
              className="px-3 py-1.5 text-xs font-medium text-text-secondary hover:text-text-primary transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2">
        {isPending && !unlocking && (
          <>
            <button
              onClick={() => setUnlocking(true)}
              disabled={actionLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-success-light text-success rounded-md hover:bg-green-100 transition-colors duration-fast disabled:opacity-50"
            >
              <Unlock className="w-3.5 h-3.5" />
              Unlock Note
            </button>
            <ConfirmAction
              onConfirm={handleReject}
              confirmText="Reject"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-error-light text-error rounded-md hover:bg-red-100 transition-colors duration-fast"
            >
              <XCircle className="w-3.5 h-3.5" />
              Reject
            </ConfirmAction>
          </>
        )}
        <div className="ml-auto">
          <Tooltip content="Delete request">
            <ConfirmAction
              onConfirm={handleDelete}
              className="p-1.5 rounded-md text-text-tertiary hover:text-error hover:bg-error-light transition-colors duration-fast"
            >
              <Trash2 className="w-4 h-4" />
            </ConfirmAction>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
function PaymentsSection() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cleaning, setCleaning] = useState(false);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/payments");
      if (res.ok) {
        const payload = await res.json();
        setData(payload);
      } else {
        toast.error("Failed to load payments");
      }
    } catch {
      toast.error("Failed to load payments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const runCleanup = useCallback(async () => {
    setCleaning(true);
    try {
      const res = await fetch("/api/admin/cleanup", { method: "POST" });
      if (res.ok) {
        toast.success("Cleanup completed");
      } else {
        toast.error("Cleanup failed");
      }
    } catch {
      toast.error("Cleanup failed");
    } finally {
      setCleaning(false);
    }
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-text-tertiary" />
      </div>
    );
  }

  const byPlanType = data?.byPlanType || { monthly: 0, yearly: 0, lifetime: 0 };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-text-secondary">{data?.totalPro || 0} Pro users</p>
        <button
          onClick={runCleanup}
          disabled={cleaning}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-subtle border border-border-default rounded-lg hover:bg-hover transition-colors duration-fast disabled:opacity-50"
        >
          {cleaning && <Loader2 className="w-4 h-4 animate-spin" />}
          Run Cleanup
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {Object.entries(byPlanType).map(([planType, count]) => (
          <div key={planType} className="bg-surface border border-border-default rounded-lg p-4">
            <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wide">{planType}</p>
            <p className="text-2xl font-bold text-text-primary mt-1">{count}</p>
          </div>
        ))}
      </div>

      <div className="bg-surface rounded-xl border border-border-default overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b border-border-default">
          <h2 className="text-sm font-semibold text-text-primary">Recent Webhooks</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-subtle border-b border-border-default">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-text-tertiary uppercase tracking-wider">Order</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-text-tertiary uppercase tracking-wider">Event</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-text-tertiary uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-text-tertiary uppercase tracking-wider">Created</th>
              </tr>
            </thead>
            <tbody>
              {(data?.recentWebhooks || []).map((log) => (
                <tr key={log._id} className="border-b border-border-default last:border-b-0">
                  <td className="px-4 py-3 font-mono text-xs text-text-secondary max-w-[260px] truncate">{log.orderId || "-"}</td>
                  <td className="px-4 py-3 text-text-secondary">{log.eventType || "-"}</td>
                  <td className="px-4 py-3 text-text-secondary">{log.processed ? "Processed" : "Pending"}</td>
                  <td className="px-4 py-3 text-text-tertiary whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

