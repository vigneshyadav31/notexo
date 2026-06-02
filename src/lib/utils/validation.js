import mongoose from "mongoose";
import {
  WHITELISTED_EMAIL_DOMAINS,
  WHITELISTED_EDU_SUFFIXES,
  WHITELISTED_CORPORATE_SUFFIXES,
} from "@/lib/constants";

export const isValidObjectId = (id) =>
  typeof id === "string" && mongoose.Types.ObjectId.isValid(id);

export const isValidPermission = (p) => ["view", "edit"].includes(p);

export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).toLowerCase());

export const isValidSlug = (slug) =>
  typeof slug === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(slug);

export const isValidUsername = (username) =>
  typeof username === "string" && /^[a-zA-Z0-9_]{3,30}$/.test(username);

export const isNonEmptyString = (value, maxLength = 10000) =>
  typeof value === "string" && value.trim().length > 0 && value.length <= maxLength;

/**
 * Check if an email domain is whitelisted.
 * Returns { valid: boolean, reason?: string }
 */
export function isWhitelistedEmailDomain(email) {
  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain) return { valid: false, reason: "Invalid email format" };

  // Exact match
  if (WHITELISTED_EMAIL_DOMAINS.has(domain)) return { valid: true };

  // Educational suffix match
  if (WHITELISTED_EDU_SUFFIXES.some((s) => domain.endsWith(s))) return { valid: true };

  // Corporate/gov suffix match
  if (WHITELISTED_CORPORATE_SUFFIXES.some((s) => domain.endsWith(s))) return { valid: true };

  return {
    valid: false,
    reason: `Use a valid email or whitelist the domain`,
  };
}
