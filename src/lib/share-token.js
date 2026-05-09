import { nanoid } from "nanoid";

/**
 * Generate a unique, URL-safe share token.
 * Default length: 21 characters (nanoid default).
 */
export function generateShareToken(length = 21) {
  return nanoid(length);
}
