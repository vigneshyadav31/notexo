import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Feedback from "@/models/Feedback";
import { rateLimit, cleanupRateLimitStore } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/utils/ip";
import { isValidEmail, isNonEmptyString } from "@/lib/utils/validation";
import {
  ok,
  badRequest,
  unauthorized,
  forbidden,
  tooManyRequests,
  serverError,
} from "@/lib/api/response";
import {
  FEEDBACK_RATE_LIMIT,
  FEEDBACK_TYPES,
  MIN_FEEDBACK_LENGTH,
} from "@/lib/constants";

/**
 * POST /api/feedback — submit user feedback
 * Body: { type, message, email?, page?, domain? }
 *
 * domain_whitelist type: no login required, email + domain required
 * Other types: login required, emailVerified required, session email used
 */
export async function POST(request) {
  try {
    cleanupRateLimitStore();

    // Rate limit: 5 per IP per hour
    const ip = getClientIp(request);
    const { allowed, remaining, resetAt } = await rateLimit(`feedback:ip:${ip}`, FEEDBACK_RATE_LIMIT, 60 * 60 * 1000);
    if (!allowed) {
      return tooManyRequests(`Too many feedback submissions. Try again after ${new Date(resetAt).toISOString()}.`);
    }

    const body = await request.json();
    const { type, message, email, page, domain } = body;

    // Validate type
    if (!type || !FEEDBACK_TYPES.includes(type)) {
      return badRequest(`type must be one of: ${FEEDBACK_TYPES.join(", ")}`);
    }

    // Validate message
    if (!message || !isNonEmptyString(message) || message.trim().length < MIN_FEEDBACK_LENGTH) {
      return badRequest(`Message must be at least ${MIN_FEEDBACK_LENGTH} characters`);
    }

    await connectDB();

    if (type === "domain_whitelist") {
      // Domain whitelist: no login required, but email + domain required
      if (!email || !isValidEmail(email)) {
        return badRequest("Email is required for domain whitelist requests");
      }
      if (!domain || typeof domain !== "string" || !domain.includes(".") || domain.length < 3) {
        return badRequest("A valid domain is required (e.g. company.com)");
      }

      await Feedback.create({
        type,
        message: message.trim(),
        email: email.toLowerCase().trim(),
        userId: null,
        page: page || null,
        domain: domain.toLowerCase().trim(),
      });
    } else {
      // Bug / Feature / General: require session with verified email
      const session = await getServerSession(authOptions);
      if (!session) return unauthorized("Please log in to submit feedback");

      // Check emailVerified via DB
      const User = (await import("@/models/User")).default;
      const user = await User.findById(session.user.id).select("emailVerified email").lean();
      if (!user || !user.emailVerified) {
        return forbidden("Email must be verified to submit feedback");
      }

      await Feedback.create({
        type,
        message: message.trim(),
        email: user.email, // Always use session email
        userId: session.user.id,
        page: page || null,
      });
    }

    // Notify admin
    if (process.env.ADMIN_EMAIL && process.env.RESEND_API_KEY) {
      try {
        const { Resend } = await import("resend");
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || "noreply@notexo.in",
          to: process.env.ADMIN_EMAIL,
          subject: `[Notexo] New Feedback — ${type}`,
          html: `
            <h2>New Feedback Received</h2>
            <p><strong>Type:</strong> ${type}</p>
            <p><strong>Message:</strong></p>
            <blockquote>${message.trim().replace(/\n/g, "<br>")}</blockquote>
            ${email ? `<p><strong>Contact:</strong> ${email}</p>` : ""}
            ${domain ? `<p><strong>Domain:</strong> ${domain}</p>` : ""}
            ${page ? `<p><strong>Page:</strong> ${page}</p>` : ""}
          `,
        });
      } catch (emailErr) {
        console.error("Feedback email failed:", emailErr);
      }
    }

    return ok();
  } catch (err) {
    console.error("POST /api/feedback error:", err);
    return serverError();
  }
}
