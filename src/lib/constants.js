/**
 * Application-wide constants.
 * Import from here — never use magic strings or numbers inline.
 */

export const AUTOSAVE_DELAY_MS = 1000;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Canonical public site URL for anything sent to real users (emails, etc.).
// Deliberately does NOT read NEXT_PUBLIC_APP_URL, which is localhost in dev —
// email links must always point at the live domain. Override only via
// NEXT_PUBLIC_SITE_URL if you ever move domains.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://notexo.in"
).replace(/\/$/, "");

// Rate limits
export const SUPPORT_REQUEST_RATE_LIMIT = 3;
export const FEEDBACK_RATE_LIMIT = 5;

// Plan limits
export const PLAN_LIMITS = {
  FREE_PRIVATE_NOTES: 3,
  FREE_SHARE_LINKS_PER_NOTE: 2,
};

// Content length validation
export const MIN_OWNERSHIP_PROOF_LENGTH = 50;
export const MIN_FEEDBACK_LENGTH = 20;

// GitHub
export const GITHUB_PROFILE_URL = "https://github.com/vigneshyadav31";

// Feedback types
export const FEEDBACK_TYPES = ["bug", "feature", "general", "domain_whitelist"];

// Email domain whitelist — only these domains (+ edu/corporate suffixes) are accepted
export const WHITELISTED_EMAIL_DOMAINS = new Set([
  // Major providers
  "gmail.com", "googlemail.com",
  "yahoo.com", "yahoo.co.uk", "yahoo.co.in", "yahoo.com.au", "ymail.com",
  "outlook.com", "hotmail.com", "hotmail.co.uk", "hotmail.in", "live.com",
  "msn.com", "windowslive.com",
  "icloud.com", "me.com", "mac.com",
  "protonmail.com", "proton.me",
  "zoho.com",
  "aol.com",
  // Indian providers
  "rediffmail.com",
  // German
  "web.de", "gmx.de", "gmx.net", "gmx.com",
  // French
  "laposte.net", "free.fr", "orange.fr", "sfr.fr",
  // Russian
  "mail.ru", "yandex.ru", "yandex.com",
  // UK
  "btinternet.com", "virginmedia.com", "sky.com",
  // Developer / professional
  "pm.me", "fastmail.com", "hey.com", "tutanota.com",
]);

// Educational domain suffixes — check with .endsWith()
export const WHITELISTED_EDU_SUFFIXES = [
  ".edu", ".ac.in", ".ac.uk", ".edu.au", ".ac.nz",
];

// Corporate domain suffixes (broad allowance for business emails)
export const WHITELISTED_CORPORATE_SUFFIXES = [
  ".gov", ".gov.in", ".gov.uk", ".mil",
];
