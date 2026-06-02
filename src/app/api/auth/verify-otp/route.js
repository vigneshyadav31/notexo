import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { rateLimit, cleanupRateLimitStore } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/utils/ip";
import { tooManyRequests, badRequest, serverError } from "@/lib/api/response";
import { isValidEmail } from "@/lib/utils/validation";

/**
 * POST /api/auth/verify-otp
 * Body: { email, otp, mode? }
 * mode: "register" (default) | "reset"
 */

export async function POST(request) {
  try {
    cleanupRateLimitStore();

    const ip = getClientIp(request);
    const { allowed, remaining, resetAt } = await rateLimit(`verify-otp:ip:${ip}`, 10, 15 * 60 * 1000);
    if (!allowed) {
      return tooManyRequests(`Too many OTP attempts. Try again after ${new Date(resetAt).toISOString()}.`);
    }

    const body = await request.json();
    const { email, otp, mode = "register" } = body;

    if (!email || !otp) {
      return badRequest("Email and OTP required");
    }

    if (!isValidEmail(email)) {
      return badRequest("Invalid email format");
    }

    if (typeof otp !== "string" || otp.length !== 6) {
      return badRequest("OTP must be a 6-digit code");
    }

    await connectDB();

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return NextResponse.json(
        { message: "No account found" },
        { status: 404 }
      );
    }

    // For register mode, check if already verified
    if (mode !== "reset" && user.emailVerified) {
      return badRequest("Email already verified");
    }

    if (!user.otpHash || !user.otpExpiresAt) {
      return badRequest("No OTP found. Please request a new one.");
    }

    // Check expiry
    if (new Date(user.otpExpiresAt) < new Date()) {
      return NextResponse.json(
        { message: "OTP has expired. Please request a new one." },
        { status: 410 }
      );
    }

    // Verify OTP
    const isValid = await bcrypt.compare(otp, user.otpHash);
    if (!isValid) {
      return NextResponse.json(
        { message: "Invalid OTP" },
        { status: 401 }
      );
    }

    if (mode === "reset") {
      // Generate a signed reset token
      const resetToken = crypto.randomBytes(32).toString("hex");
      const resetTokenHash = await bcrypt.hash(resetToken, 10);
      const resetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 min

      user.resetTokenHash = resetTokenHash;
      user.resetTokenExpiresAt = resetTokenExpiresAt;
      user.otpHash = null;
      user.otpExpiresAt = null;
      await user.save();

      return NextResponse.json({
        success: true,
        resetToken,
        message: "OTP verified. Proceed to reset your password.",
      });
    }

    // Default: register mode — mark email as verified
    user.emailVerified = true;
    user.otpHash = null;
    user.otpExpiresAt = null;
    await user.save();

    return NextResponse.json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (err) {
    console.error("OTP verification error:", err);
    return serverError();
  }
}
