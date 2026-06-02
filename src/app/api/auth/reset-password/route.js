import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { rateLimit, cleanupRateLimitStore } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/utils/ip";
import { isValidEmail } from "@/lib/utils/validation";
import { ok, badRequest, tooManyRequests, serverError } from "@/lib/api/response";

/**
 * POST /api/auth/reset-password
 * Body: { email, resetToken, newPassword }
 */
export async function POST(request) {
  try {
    cleanupRateLimitStore();

    const ip = getClientIp(request);
    const { allowed } = await rateLimit(`reset-pwd:ip:${ip}`, 5, 15 * 60 * 1000);
    if (!allowed) {
      return tooManyRequests("Too many requests. Please try again later.");
    }

    const body = await request.json();
    const { email, resetToken, newPassword } = body;

    if (!email || !isValidEmail(email)) {
      return badRequest("Invalid email format");
    }
    if (!resetToken || typeof resetToken !== "string") {
      return badRequest("Reset token is required");
    }
    if (!newPassword || typeof newPassword !== "string" || newPassword.length < 8) {
      return badRequest("Password must be at least 8 characters");
    }

    await connectDB();

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.resetTokenHash || !user.resetTokenExpiresAt) {
      return badRequest("Invalid or expired reset token");
    }

    // Check token expiry
    if (new Date(user.resetTokenExpiresAt) < new Date()) {
      user.resetTokenHash = null;
      user.resetTokenExpiresAt = null;
      await user.save();
      return badRequest("Reset token has expired. Please request a new one.");
    }

    // Verify token
    const isValid = await bcrypt.compare(resetToken, user.resetTokenHash);
    if (!isValid) {
      return badRequest("Invalid or expired reset token");
    }

    // Hash new password and save
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetTokenHash = null;
    user.resetTokenExpiresAt = null;
    user.otpHash = null;
    user.otpExpiresAt = null;
    await user.save();

    return ok({ message: "Password reset successfully" });
  } catch (err) {
    console.error("POST /api/auth/reset-password error:", err);
    return serverError();
  }
}
