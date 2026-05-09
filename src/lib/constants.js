/**
 * Application-wide constants.
 * Import from here — never use magic strings or numbers inline.
 */

export const AUTOSAVE_DELAY_MS = 1500;
export const OTP_EXPIRY_MINUTES = 10;
export const MAX_SLUG_LENGTH = 100;
export const MIN_SLUG_LENGTH = 1;
export const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,30}$/;
export const SLUG_REGEX = /^[a-zA-Z0-9_-]+$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Rate limits
export const SUPPORT_REQUEST_RATE_LIMIT = 3;
export const FEEDBACK_RATE_LIMIT = 5;
export const PASSWORD_UNLOCK_MAX_ATTEMPTS = 5;

// Content length validation
export const MIN_OWNERSHIP_PROOF_LENGTH = 50;
export const MIN_FEEDBACK_LENGTH = 20;

// GitHub
export const GITHUB_PROFILE_URL = "https://github.com/vigneshyadav31";

// sessionStorage keys
export const GITHUB_PROMPT_SESSION_KEY = "notexo-github-prompt";
export const EDITOR_TAB_STORAGE_PREFIX = "notexo-editor-tab-";
export const PAGE_VIEW_STORAGE_PREFIX = "notexo-pageview-";
export const EXPIRED_BANNER_SESSION_PREFIX = "notexo-expired-banner-";

// Namespace & permission enums
export const NAMESPACE = {
  PUBLIC: "public",
  PRIVATE: "private",
};

export const PERMISSION = {
  VIEW: "view",
  EDIT: "edit",
};

export const VISIBILITY = {
  PUBLIC: "public",
  PRIVATE: "private",
};

// Editor fonts (used in EditorToolbar FontFamilyMenu)
export const EDITOR_FONTS = [
  { label: "Default (Inter)", value: "Inter" },
  { label: "Serif (Georgia)", value: "Georgia" },
  { label: "Mono (JetBrains)", value: "JetBrains Mono" },
  { label: "Roboto", value: "Roboto" },
  { label: "Arial", value: "Arial" },
  { label: "Times New Roman", value: "Times New Roman" },
];

// Color swatches (used in ColorPicker)
export const TEXT_COLORS = [
  { name: "Default", value: null },
  { name: "Gray", value: "#6b7280" },
  { name: "Brown", value: "#92400e" },
  { name: "Orange", value: "#ea580c" },
  { name: "Yellow", value: "#ca8a04" },
  { name: "Green", value: "#16a34a" },
  { name: "Blue", value: "#2563eb" },
  { name: "Purple", value: "#7c3aed" },
  { name: "Pink", value: "#db2777" },
  { name: "Red", value: "#dc2626" },
];

export const HIGHLIGHT_COLORS = [
  { name: "None", value: null },
  { name: "Yellow", value: "#fef08a" },
  { name: "Green", value: "#bbf7d0" },
  { name: "Blue", value: "#bfdbfe" },
  { name: "Purple", value: "#e9d5ff" },
  { name: "Pink", value: "#fbcfe8" },
  { name: "Red", value: "#fecaca" },
  { name: "Orange", value: "#fed7aa" },
  { name: "Gray", value: "#e5e7eb" },
];

// Feedback types
export const FEEDBACK_TYPES = ["bug", "feature", "general"];

// Support request types
export const SUPPORT_REQUEST_TYPES = ["password_recovery"];
