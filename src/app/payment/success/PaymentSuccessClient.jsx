"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";

/**
 * Presentational payment result. Activation is performed and verified
 * server-side (checkout handler -> /api/payments/verify, plus the webhook as the
 * authoritative path); this page only reflects the outcome.
 */
export default function PaymentSuccessClient() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status");
  const plan = searchParams.get("plan");
  const success = status === "success";

  if (success) {
    return (
      <div className="max-w-lg mx-auto px-5 py-20 text-center">
        <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-4" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-text-primary mb-2">Payment Successful!</h1>
        <p className="text-sm text-text-secondary mb-6">You&apos;re now a Notexo Pro member.</p>
        {plan && (
          <div className="bg-surface border border-border-default rounded-lg p-4 text-left mb-6">
            <p className="text-sm text-text-secondary">
              Plan: <span className="font-semibold text-text-primary capitalize">{plan}</span>
            </p>
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold border border-border-default text-text-secondary rounded-lg hover:bg-hover transition-colors duration-fast"
          >
            Start Writing
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-5 py-20 text-center">
      <XCircle className="w-12 h-12 text-error mx-auto mb-4" aria-hidden="true" />
      <h1 className="text-2xl font-bold text-text-primary mb-2">Payment not completed</h1>
      <p className="text-sm text-text-secondary mb-6">
        Your payment could not be confirmed. If money was deducted, it will be auto-refunded by the
        gateway, or you can contact support.
      </p>
      <div className="flex flex-col sm:flex-row gap-2 justify-center">
        <Link
          href="/pricing"
          className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
        >
          Try Again
        </Link>
        <Link
          href="/support"
          className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold border border-border-default text-text-secondary rounded-lg hover:bg-hover transition-colors duration-fast"
        >
          Contact Support
        </Link>
      </div>
    </div>
  );
}
