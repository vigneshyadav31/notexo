"use client";

import { useMemo } from "react";
import { adsEnabled } from "@/lib/adsConfig";

/**
 * A single Adsterra `atOptions` banner, isolated in its own iframe.
 *
 * Why an iframe: every highperformanceformat unit sets a global `atOptions`
 * that the next invoke.js reads. Rendered inline on the same page they
 * overwrite each other and only the last one works. Giving each unit its own
 * srcdoc document scopes that global and keeps the ad's scripts off the main
 * page tree.
 *
 * The sandbox intentionally omits `allow-top-navigation`, so an ad cannot
 * hijack the visitor's tab with a full-page redirect — popunders (allow-popups)
 * still open in a new tab, which the network needs for revenue.
 */
export default function AdUnit({ adKey, width, height, className = "" }) {
  const srcDoc = useMemo(
    () =>
      `<!doctype html><html><head><meta charset="utf-8">` +
      `<style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}</style></head>` +
      `<body><script type="text/javascript">atOptions={'key':'${adKey}','format':'iframe','height':${height},'width':${width},'params':{}};</script>` +
      `<script type="text/javascript" src="https://www.highperformanceformat.com/${adKey}/invoke.js"></script></body></html>`,
    [adKey, width, height]
  );

  if (!adsEnabled() || !adKey) return null;

  return (
    <iframe
      title="Advertisement"
      aria-hidden="true"
      srcDoc={srcDoc}
      width={width}
      height={height}
      scrolling="no"
      sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
      style={{ border: 0, display: "block", width, height, overflow: "hidden" }}
      className={className}
    />
  );
}
