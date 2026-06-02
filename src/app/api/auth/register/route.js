import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { rateLimit, cleanupRateLimitStore } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/utils/ip";
import { tooManyRequests, badRequest, serverError } from "@/lib/api/response";
import { isValidEmail, isValidUsername, isWhitelistedEmailDomain } from "@/lib/utils/validation";
import { generateOtp } from "@/lib/utils/otp";
import { sendOtpEmail } from "@/lib/email";

/**
 * POST /api/auth/register
 * Body: { username, email, password }
 */

export async function POST(request) {
  try {
    cleanupRateLimitStore();

    const ip = getClientIp(request);
    const { allowed, remaining, resetAt } = await rateLimit(`register:ip:${ip}`, 5, 15 * 60 * 1000);
    if (!allowed) {
      return tooManyRequests(`Too many registration attempts. Try again after ${new Date(resetAt).toISOString()}.`);
    }

    const body = await request.json();
    const { username, email, password } = body;

    // Validate inputs
    if (!username || !email || !password) {
      return badRequest("All fields are required");
    }

    if (!isValidUsername(username)) {
      return badRequest("Username must be 3-30 characters, only letters, numbers, and underscores");
    }

    if (!isValidEmail(email)) {
      return badRequest("Invalid email format");
    }

    if (typeof password !== "string" || password.length < 8) {
      return badRequest("Password must be at least 8 characters");
    }

    // Domain whitelist check — BEFORE any DB query
    const domainCheck = isWhitelistedEmailDomain(email);
    if (!domainCheck.valid) {
      return badRequest(domainCheck.reason);
    }

    await connectDB();

    // Check duplicates
    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      return NextResponse.json(
        { message: "Email already registered" },
        { status: 409 }
      );
    }

    const existingUsername = await User.findOne({
      username: username.toLowerCase(),
    });
    if (existingUsername) {
      return NextResponse.json(
        { message: "Username already taken" },
        { status: 409 }
      );
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Generate OTP
    const otp = generateOtp();
    const otpHash = await bcrypt.hash(otp, 10);
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    // Create user
    await User.create({
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      passwordHash,
      provider: "credentials",
      emailVerified: false,
      otpHash,
      otpExpiresAt,
    });

    // Send OTP via Resend
    await sendOtpEmail(email.toLowerCase(), otp, "registration");

    return NextResponse.json({
      success: true,
      message: "Account created. Check your email for OTP.",
    });
  } catch (err) {
    console.error("Registration error:", err);
    return serverError();
  }
}
