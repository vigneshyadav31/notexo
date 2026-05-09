"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

export default function HeroInput() {
  const [slug, setSlug] = useState("");
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = slug.trim().toLowerCase();
    if (!trimmed) {
      toast.error("Please enter a slug");
      return;
    }
    if (!/^[a-zA-Z0-9-_]+$/.test(trimmed)) {
      toast.error("Only letters, numbers, hyphens, and underscores allowed");
      return;
    }
    router.push(`/${trimmed}`);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 bg-surface border border-border-default rounded-xl shadow-md hover:shadow-lg transition-shadow duration-normal p-1.5">
        <div className="flex items-center w-full min-w-0 sm:flex-1">
          <span className="pl-3 pr-1 text-sm font-medium text-text-tertiary whitespace-nowrap">
            notexo.in/
          </span>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="your-note"
            className="plain-text-input min-w-0 flex-1 scroll-mt-32 py-2.5 pr-2 text-sm text-text-primary bg-transparent outline-none focus-visible:outline-none focus-visible:ring-0 placeholder:text-text-tertiary"
            id="slug-input"
            suppressHydrationWarning
          />
        </div>
        <button
          type="submit"
          className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
          suppressHydrationWarning
        >
          Open
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}
