"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Loader2, KeyRound } from "lucide-react";
import toast from "react-hot-toast";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.toLowerCase().trim() }),
      });

      const data = await res.json();

      if (res.status === 429) {
        toast.error("Too many requests. Please try again later.");
      } else if (!res.ok) {
        toast.error(data.message || "Something went wrong");
      } else {
        setSent(true);
        toast.success("Check your email for a 6-digit code");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-accent-light flex items-center justify-center mx-auto mb-4">
            <KeyRound className="w-7 h-7 text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">
            Forgot password?
          </h1>
          <p className="text-sm text-text-secondary">
            Enter your email and we&apos;ll send you a reset code
          </p>
        </div>

        <div className="bg-surface rounded-xl border border-border-default shadow-md p-6">
          {sent ? (
            <div className="text-center space-y-4">
              <div className="text-3xl">📧</div>
              <p className="text-sm text-text-secondary">
                If an account exists with <span className="font-medium text-text-primary">{email}</span>,
                you&apos;ll receive a 6-digit code.
              </p>
              <Link
                href={`/verify-otp?mode=reset&email=${encodeURIComponent(email.toLowerCase().trim())}`}
                className="inline-flex items-center justify-center w-full py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
              >
                Enter code
              </Link>
              <button
                onClick={() => setSent(false)}
                className="text-sm text-text-tertiary hover:text-text-primary transition-colors"
              >
                Resend code
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-subtle border border-border-default rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-focus-ring text-text-primary placeholder:text-text-tertiary"
                    required
                    autoFocus
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Send reset code"
                )}
              </button>
            </form>
          )}
        </div>

        <p className="mt-5 text-center text-sm text-text-secondary">
          Remember your password?{" "}
          <Link
            href="/login"
            className="font-medium text-accent hover:text-accent-hover"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
