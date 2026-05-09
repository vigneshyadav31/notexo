"use client";

import { useEffect, useState, useCallback } from "react";
import { Github } from "lucide-react";
import { usePathname } from "next/navigation";
import {
  GITHUB_PROFILE_URL,
  GITHUB_PROMPT_SESSION_KEY,
} from "@/lib/constants";

/**
 * GitHubBanner — One-time dismissible prompt to follow on GitHub.
 * Shows once per session. Hidden on /feedback page.
 * Uses sessionStorage to track dismissal.
 */
export default function GitHubBanner() {
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // Never show on /feedback
    if (pathname === "/feedback") return;

    const dismissed = sessionStorage.getItem(GITHUB_PROMPT_SESSION_KEY);
    if (!dismissed) {
      const timer = setTimeout(() => setVisible(true), 3000);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  const handleDismiss = useCallback(() => {
    sessionStorage.setItem(GITHUB_PROMPT_SESSION_KEY, "1");
    setVisible(false);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-accent-light border-t border-accent/20 px-4 py-3">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <p className="text-sm text-accent-dark font-medium">
          👋 Enjoying Notexo? Follow{" "}
          <a
            href={GITHUB_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline font-semibold hover:text-accent transition-colors"
          >
            @vigneshyadav31
          </a>{" "}
          on GitHub!
        </p>
        <div className="flex items-center gap-2 flex-shrink-0">
          <a
            href={GITHUB_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
          >
            <Github className="w-3.5 h-3.5" />
            Follow on GitHub
          </a>
          <button
            onClick={handleDismiss}
            className="px-3 py-1.5 text-xs font-medium text-text-tertiary border border-border-default rounded-lg hover:bg-hover transition-colors duration-fast"
          >
            ✕ Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
