import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { rateLimit, cleanupRateLimitStore } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/utils/ip";
import { isValidEmail } from "@/lib/utils/validation";
import { generateOtp } from "@/lib/utils/otp";
import { sendOtpEmail } from "@/lib/email";
import { ok, badRequest, tooManyRequests, serverError } from "@/lib/api/response";

/**
 * POST /api/auth/forgot-password
 * Body: { email }
 */
export async function POST(request) {
  try {
    cleanupRateLimitStore();

    const ip = getClientIp(request);
    const { allowed } = await rateLimit(`forgot-pwd:ip:${ip}`, 5, 15 * 60 * 1000);
    if (!allowed) {
      return tooManyRequests("Too many requests. Please try again later.");
    }

    const body = await request.json();
    const { email } = body;

    if (!email || !isValidEmail(email)) {
      return badRequest("Please enter a valid email address");
    }

    await connectDB();

    const user = await User.findOne({ email: email.toLowerCase() });

    // Always return success — do not leak whether email exists
    if (!user) {
      return ok({ message: "If an account exists with this email, you will receive a verification code." });
    }

    // Generate 6-digit OTP
    const otp = generateOtp();
    const otpHash = await bcrypt.hash(otp, 10);
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    user.otpHash = otpHash;
    user.otpExpiresAt = otpExpiresAt;
    await user.save();

    // Send OTP email
    await sendOtpEmail(email.toLowerCase(), otp, "password_reset");

    return ok({ message: "If an account exists with this email, you will receive a verification code." });
  } catch (err) {
    console.error("POST /api/auth/forgot-password error:", err);
    return serverError();
  }
}
