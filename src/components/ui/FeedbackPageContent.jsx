"use client";

import { useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Loader2, MessageSquare } from "lucide-react";
import { FEEDBACK_TYPES, MIN_FEEDBACK_LENGTH, EMAIL_REGEX } from "@/lib/constants";

const TYPE_LABELS = {
  bug: "🐛 Bug Report",
  feature: "✨ Feature Request",
  general: "💬 General",
  domain_whitelist: "🌐 Domain Request",
};

/**
 * FeedbackPageContent — Centered feedback form for the /feedback route.
 * domain_whitelist type: no login needed, email + domain required.
 * Other types: login required with verified email.
 */
export default function FeedbackPageContent() {
  const { data: session, status } = useSession();
  const [type, setType] = useState("general");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isDomainRequest = type === "domain_whitelist";
  const needsAuth = !isDomainRequest;
  const isLoggedIn = !!session;

  const handleTypeChange = useCallback((t) => {
    setType(t);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (message.trim().length < MIN_FEEDBACK_LENGTH) {
      toast.error(`Please write at least ${MIN_FEEDBACK_LENGTH} characters`);
      return;
    }

    if (isDomainRequest) {
      if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
        toast.error("Please enter a valid email");
        return;
      }
      if (!domain.trim() || !domain.includes(".") || domain.trim().length < 3) {
        toast.error("Enter a valid domain (e.g. company.com)");
        return;
      }
    } else if (!isLoggedIn) {
      toast.error("Please log in to submit feedback");
      return;
    }

    setLoading(true);
    try {
      const body = {
        type,
        message: message.trim(),
        page: typeof window !== "undefined" ? window.location.pathname : null,
      };

      if (isDomainRequest) {
        body.email = email.trim();
        body.domain = domain.trim();
      }

      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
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
  }, [type, message, email, domain, isDomainRequest, isLoggedIn]);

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
            Help us make Notexo better. Report bugs, suggest features, or
            request domain whitelisting.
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
                setDomain("");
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

            {/* Auth notice for non-domain types */}
            {needsAuth && !isLoggedIn && status !== "loading" && (
              <div className="bg-warning-light border border-warning/20 rounded-lg p-3">
                <p className="text-sm text-warning">
                  Please{" "}
                  <Link href="/login" className="font-medium underline hover:no-underline">
                    log in
                  </Link>{" "}
                  to submit feedback.
                </p>
              </div>
            )}

            {/* Domain + Email fields for domain_whitelist */}
            {isDomainRequest && (
              <>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">
                    Domain to whitelist
                  </label>
                  <input
                    type="text"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    placeholder="company.com"
                    className="w-full px-3 py-2.5 text-sm bg-subtle border border-border-default rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-focus-ring text-text-primary placeholder:text-text-tertiary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-1.5">
                    Your email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-3 py-2.5 text-sm bg-subtle border border-border-default rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-focus-ring text-text-primary placeholder:text-text-tertiary"
                  />
                </div>
              </>
            )}

            {/* Message */}
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                {isDomainRequest ? "Why should this domain be whitelisted?" : "Message"}
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                placeholder={isDomainRequest ? "We use this domain for our team/organization..." : "Describe the bug, feature idea, or share your thoughts..."}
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

            <button
              type="submit"
              disabled={loading || (needsAuth && !isLoggedIn)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isDomainRequest ? "Request Whitelist" : "Send Feedback"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
