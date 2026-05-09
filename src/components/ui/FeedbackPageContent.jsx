"use client";

import { useState, useCallback } from "react";
import toast from "react-hot-toast";
import { Loader2, MessageSquare } from "lucide-react";
import { FEEDBACK_TYPES, MIN_FEEDBACK_LENGTH, EMAIL_REGEX } from "@/lib/constants";

const TYPE_LABELS = {
  bug: "🐛 Bug Report",
  feature: "✨ Feature Request",
  general: "💬 General",
};

/**
 * FeedbackPageContent — Centered feedback form for the /feedback route.
 * Mirrors FeedbackModal but as a full-page layout.
 */
export default function FeedbackPageContent() {
  const [type, setType] = useState("general");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleTypeChange = useCallback((t) => {
    setType(t);
  }, []);

  const handleMessageChange = useCallback((e) => {
    setMessage(e.target.value);
  }, []);

  const handleEmailChange = useCallback((e) => {
    setEmail(e.target.value);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (message.trim().length < MIN_FEEDBACK_LENGTH) {
      toast.error(`Please write at least ${MIN_FEEDBACK_LENGTH} characters`);
      return;
    }
    if (email.trim() && !EMAIL_REGEX.test(email.trim())) {
      toast.error("Please enter a valid email or leave it blank");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          message: message.trim(),
          email: email.trim() || null,
          page: typeof window !== "undefined" ? window.location.pathname : null,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSubmitted(true);
      } else if (res.status === 429) {
        toast.error("Too many submissions. Please try again later.");
      } else {
        toast.error(data.message || "Failed to submit feedback");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [type, message, email]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-accent-light flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-6 h-6 text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary mb-2">
            Send Feedback
          </h1>
          <p className="text-sm text-text-secondary">
            Help us make Notexo better. Report bugs, suggest features, or share
            your thoughts.
          </p>
        </div>

        {submitted ? (
          <div className="bg-surface border border-border-default rounded-xl p-8 text-center shadow-sm">
            <div className="text-3xl mb-3">🎉</div>
            <p className="text-base font-semibold text-text-primary mb-2">
              Thank you for your feedback!
            </p>
            <p className="text-sm text-text-secondary mb-5">
              Your feedback helps us make Notexo better. We read every
              submission.
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                setMessage("");
                setEmail("");
                setType("general");
              }}
              className="px-5 py-2 text-sm font-medium bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
            >
              Send another
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="bg-surface border border-border-default rounded-xl p-6 shadow-sm space-y-5">
            {/* Type Selector */}
            <div>
              <p className="text-xs font-medium text-text-secondary mb-2">
                Feedback type
              </p>
              <div className="flex gap-2 flex-wrap">
                {FEEDBACK_TYPES.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => handleTypeChange(t)}
                    className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors duration-fast ${type === t
                        ? "bg-accent-light text-accent border-accent/30"
                        : "bg-subtle text-text-secondary border-border-default hover:bg-hover"
                      }`}
                  >
                    {TYPE_LABELS[t]}
                  </button>
                ))}
              </div>
            </div>

            {/* Message */}
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Message
              </label>
              <textarea
                value={message}
                onChange={handleMessageChange}
                rows={5}
                placeholder="Describe the bug, feature idea, or share your thoughts..."
                className="w-full px-3 py-2.5 text-sm bg-subtle border border-border-default rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-focus-ring text-text-primary placeholder:text-text-tertiary resize-none"
              />
              <div className="flex justify-between mt-1">
                <p className="text-xs text-text-tertiary">
                  Min {MIN_FEEDBACK_LENGTH} characters
                </p>
                <p
                  className={`text-xs ${message.length < MIN_FEEDBACK_LENGTH
                      ? "text-text-tertiary"
                      : "text-success"
                    }`}
                >
                  {message.length} chars
                </p>
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Your email{" "}
                <span className="text-text-tertiary font-normal">
                  (optional, for follow-up)
                </span>
              </label>
              <input
                type="email"
                value={email}
                onChange={handleEmailChange}
                placeholder="you@example.com"
                className="w-full px-3 py-2.5 text-sm bg-subtle border border-border-default rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-focus-ring text-text-primary placeholder:text-text-tertiary"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Send Feedback
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
