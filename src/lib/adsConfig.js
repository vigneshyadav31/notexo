/**
 * Adsterra (highperformanceformat.com) ad-unit keys.
 *
 * Each `atOptions` banner is rendered inside its own sandboxed iframe so the
 * shared `atOptions` global can't clobber sibling units (see AdUnit.jsx).
 *
 * Toggle all ads off without a redeploy by setting
 * NEXT_PUBLIC_ADS_ENABLED="false".
 */

export const AD_UNITS = {
  // 728x90 — desktop leaderboard (top banner)
  leaderboard: { key: "aa8dc4522001aacaee486d2d677ec4ea", width: 728, height: 90 },
  // 320x50 — mobile banner (top banner on small screens)
  mobileBanner: { key: "0ecdcaaef9d45ccc13baa82395d303b7", width: 320, height: 50 },
  // 300x250 — medium rectangle (below the note)
  rectangle: { key: "9b1195ff56d673b7fd62865920204c80", width: 300, height: 250 },
  // 160x600 — wide skyscraper (fixed sidebar on xl screens)
  skyscraper: { key: "33f28e4e0edef8b6488940631ce865af", width: 160, height: 600 },
  // Spare sizes — kept for future placements, not currently rendered.
  banner468: { key: "775b0c7cc91b370dd31b0b818a55b37e", width: 468, height: 60 },
  halfColumn: { key: "c3930ce176d0cb48eade176ada9e70d8", width: 160, height: 300 },
};

export function adsEnabled() {
  return process.env.NEXT_PUBLIC_ADS_ENABLED !== "false";
}
