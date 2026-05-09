"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Loader2, Send } from "lucide-react";

export default function RequestAccessButtonClient({ noteId }) {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleRequest = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/access-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteId }),
      });
      if (res.ok) {
        toast.success("Access request sent!");
        setSent(true);
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to send request");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-success bg-success-light rounded-lg">
        ✓ Request sent — waiting for approval
      </div>
    );
  }

  return (
    <button
      onClick={handleRequest}
      disabled={loading}
      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Send className="w-4 h-4" />
      )}
      Request Access
    </button>
  );
}
