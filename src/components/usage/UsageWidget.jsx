"use client";

import { useEffect, useState, useCallback } from "react";
import { Activity, Database, Zap, ChevronDown, AlertTriangle } from "lucide-react";

/** Vercel triangle mark. */
function VercelMark() {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" aria-hidden="true" fill="currentColor">
      <path d="M12 3 L22 21 H2 Z" />
    </svg>
  );
}

const PROVIDER_ICON = {
  vercel: { Icon: VercelMark, tint: "text-text-primary bg-subtle" },
  mongo: { Icon: Database, tint: "text-success bg-success-light" },
  redis: { Icon: Zap, tint: "text-accent bg-accent-light" },
};

function barColor(pct) {
  if (pct >= 100) return "bg-error";
  if (pct >= 80) return "bg-warning";
  if (pct >= 60) return "bg-amber-400";
  return "bg-success";
}

function pctTextColor(pct) {
  if (pct >= 100) return "text-error";
  if (pct >= 80) return "text-warning";
  return "text-text-secondary";
}

function UsageRow({ item }) {
  const pct = item.pct || 0;
  const meta = PROVIDER_ICON[item.key] || PROVIDER_ICON.redis;
  const { Icon } = meta;
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className={`flex h-7 w-7 items-center justify-center rounded-lg flex-shrink-0 ${meta.tint}`}>
          <Icon className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-medium text-text-primary">{item.provider}</span>
          <span className="block text-[10px] text-text-tertiary truncate">{item.detail}</span>
        </span>
      </div>
      <div className="flex items-center gap-2 w-32 flex-shrink-0">
        <div className="h-1.5 flex-1 rounded-full bg-subtle overflow-hidden">
          <div
            className={`h-full rounded-full ${barColor(pct)}`}
            style={{ width: `${Math.min(100, pct)}%` }}
          />
        </div>
        <span className={`text-xs font-semibold tabular-nums w-10 text-right ${pctTextColor(pct)}`}>
          {pct}%
        </span>
      </div>
    </div>
  );
}

export default function UsageWidget() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/usage");
      if (!res.ok) return;
      setData(await res.json());
    } catch {
      /* widget is non-critical — stay hidden on failure */
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (!data?.resources?.length) return null;

  return (
    <section
      aria-label="Infrastructure usage"
      className="mb-6 rounded-xl border border-border-default bg-surface overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-hover transition-colors duration-fast"
      >
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-lg flex-shrink-0 ${
            data.exceeded ? "bg-error-light text-error" : "bg-accent-light text-accent"
          }`}
        >
          {data.exceeded ? (
            <AlertTriangle className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Activity className="w-4 h-4" aria-hidden="true" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-text-primary">
            {data.exceeded ? "Some resources are maxed out" : "Infrastructure usage"}
          </span>
          <span className="block text-xs text-text-tertiary truncate">
            {data.freeUntil
              ? `Free at least until ${new Date(data.freeUntil).toLocaleDateString()}`
              : "Notexo runs on free tiers here's how full they are"}
          </span>
        </span>
        <span className="text-xs font-semibold text-text-secondary tabular-nums flex-shrink-0">
          {data.peakPct}% peak
        </span>
        <ChevronDown
          className={`w-4 h-4 text-text-tertiary flex-shrink-0 transition-transform duration-fast ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="px-4 pb-3">
          {data.resources.map((item) => (
            <UsageRow key={item.key} item={item} />
          ))}
          <p className="text-[11px] text-text-tertiary pt-1.5">
            When these fill up, Notexo needs paid plans to stay online. Pro is coming soon.
          </p>
        </div>
      )}
    </section>
  );
}
