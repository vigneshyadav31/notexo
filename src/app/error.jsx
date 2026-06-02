"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

/**
 * Route-segment error boundary. Catches render/runtime errors in any page
 * below the root layout and offers recovery without a full reload.
 */
export default function Error({ error, reset }) {
  useEffect(() => {
    // Surfaced to the server/browser console; no sensitive details shown to the user.
    console.error("Route error:", error);
  }, [error]);

  return (
    <main
      role="alert"
      className="min-h-[70vh] flex items-center justify-center px-5 py-16"
    >
      <div className="max-w-md w-full text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-error-light">
          <AlertTriangle className="h-7 w-7 text-error" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-text-primary mb-2">
          Something went wrong
        </h1>
        <p className="text-text-secondary mb-6">
          An unexpected error occurred. You can try again, or head back home.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border border-border-default text-text-secondary rounded-lg hover:bg-hover transition-colors duration-fast"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
