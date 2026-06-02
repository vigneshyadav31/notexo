import crypto from "crypto";

/**
 * Generate a cryptographically-secure 6-digit numeric OTP.
 * Uses crypto.randomInt (CSPRNG) — never Math.random, which is predictable.
 */
export function generateOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}
