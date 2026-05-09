import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { isTempEmail } from "@/lib/temp-mail";
import { rateLimit, cleanupRateLimitStore } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/utils/ip";
import { tooManyRequests, badRequest, serverError } from "@/lib/api/response";
import { isValidEmail, isValidUsername } from "@/lib/utils/validation";

/**
 * POST /api/auth/register
 * Body: { username, email, password }
 */

export async function POST(request) {
  try {
    cleanupRateLimitStore();

    const ip = getClientIp(request);
    const { allowed, remaining, resetAt } = rateLimit(`register:ip:${ip}`, 5, 15 * 60 * 1000);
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

    if (typeof password !== "string" || password.length < 6) {
      return badRequest("Password must be at least 6 characters");
    }

    // Temp mail check
    const isTemp = await isTempEmail(email);
    if (isTemp) {
      return badRequest("Please use a permanent email address");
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
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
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

    // Send OTP via Resend (if configured)
    if (process.env.RESEND_API_KEY) {
      try {
        const { Resend } = await import("resend");
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || "noreply@notexo.in",
          to: email.toLowerCase(),
          subject: "Notexo — Verify your email",
          html: `
            <div style="font-family: Inter, sans-serif; max-width: 400px; margin: 0 auto; padding: 20px;">
              <h2 style="color: #0d0d0d;">Verify your email</h2>
              <p style="color: #555;">Your verification code is:</p>
              <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; text-align: center; padding: 20px; background: #f4f4f5; border-radius: 8px; margin: 16px 0;">
                ${otp}
              </div>
              <p style="color: #8c8c8c; font-size: 13px;">This code expires in 10 minutes.</p>
            </div>
          `,
        });
      } catch (emailErr) {
        console.error("Failed to send OTP email:", emailErr);
        // Don't fail registration if email fails — log the OTP for dev
      }
    } else {
      // Dev mode — log OTP to console
      // Dev mode: configure RESEND_API_KEY to receive OTP emails
    }

    return NextResponse.json({
      success: true,
      message: "Account created. Check your email for OTP.",
    });
  } catch (err) {
    console.error("Registration error:", err);
    return serverError();
  }
}
