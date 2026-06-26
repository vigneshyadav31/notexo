"use client";

import { useEffect, useState } from "react";
import AdUnit from "./AdUnit";
import { AD_UNITS, adsEnabled } from "@/lib/adsConfig";

/** Small "Advertisement" label + centered frame, with reserved height to avoid layout shift. */
function AdFrame({ minHeight, children, className = "" }) {
  return (
    <div className={`flex flex-col items-center ${className}`} style={{ minHeight }}>
      <span className="mb-1 text-[10px] uppercase tracking-wider text-text-tertiary/70 select-none">
        Advertisement
      </span>
      {children}
    </div>
  );
}

/** Match a media query on the client; returns null until measured (avoids SSR mismatch). */
function useMediaQuery(query) {
  const [matches, setMatches] = useState(null);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/**
 * Top banner — 728x90 on desktop, 320x50 on mobile. Only the matching size is
 * mounted, so the ad network never records an unviewable hidden impression.
 */
export function TopBannerAd() {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  if (!adsEnabled()) return null;
  // Reserve the taller of the two heights while measuring to keep CLS low.
  if (isDesktop === null) return <div style={{ minHeight: 90 }} className="mb-4" />;

  const unit = isDesktop ? AD_UNITS.leaderboard : AD_UNITS.mobileBanner;
  return (
    <AdFrame minHeight={isDesktop ? 110 : 70} className="mb-4">
      <AdUnit adKey={unit.key} width={unit.width} height={unit.height} />
    </AdFrame>
  );
}

/** 300x250 rectangle, placed below the note. */
export function RectangleAd() {
  if (!adsEnabled()) return null;
  const unit = AD_UNITS.rectangle;
  return (
    <AdFrame minHeight={270} className="mt-8">
      <AdUnit adKey={unit.key} width={unit.width} height={unit.height} />
    </AdFrame>
  );
}

/**
 * 160x600 skyscraper, fixed to the right gutter — only on xl screens that have
 * room beside the centered note column. Mounted only when it actually fits.
 */
export function SkyscraperAd() {
  const isWide = useMediaQuery("(min-width: 1280px)");
  if (!adsEnabled() || !isWide) return null;
  const unit = AD_UNITS.skyscraper;
  return (
    <div className="fixed right-6 top-28 z-10 hidden xl:flex flex-col items-center">
      <span className="mb-1 text-[10px] uppercase tracking-wider text-text-tertiary/70 select-none">
        Advertisement
      </span>
      <AdUnit adKey={unit.key} width={unit.width} height={unit.height} />
    </div>
  );
}
