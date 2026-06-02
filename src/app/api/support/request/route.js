import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";
import SupportRequest from "@/models/SupportRequest";
import { rateLimit, cleanupRateLimitStore } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/utils/ip";
import { isValidSlug, isValidEmail, isNonEmptyString } from "@/lib/utils/validation";
import {
  ok,
  badRequest,
  notFound,
  tooManyRequests,
  serverError,
} from "@/lib/api/response";
import {
  EMAIL_REGEX,
  MIN_OWNERSHIP_PROOF_LENGTH,
  SUPPORT_REQUEST_RATE_LIMIT,
} from "@/lib/constants";

/**
 * POST /api/support/request — submit a password recovery request
 * Body: { slug, claimantEmail, ownershipProof }
 */
export async function POST(request) {
  try {
    cleanupRateLimitStore();

    const ip = getClientIp(request);

    const body = await request.json();
    const { slug, claimantEmail, ownershipProof } = body;

    // Validate inputs
    if (!slug || typeof slug !== "string") return badRequest("Slug is required");
    if (!isValidSlug(slug)) return badRequest("Invalid slug format");
    if (!claimantEmail || !isValidEmail(claimantEmail)) {
      return badRequest("A valid email address is required");
    }
    if (!ownershipProof || !isNonEmptyString(ownershipProof) || ownershipProof.trim().length < MIN_OWNERSHIP_PROOF_LENGTH) {
      return badRequest(
        `Ownership proof must be at least ${MIN_OWNERSHIP_PROOF_LENGTH} characters`
      );
    }

    // Rate limit: 3 requests per IP per 24h AND 3 per email per 24h
    const ipResult = await rateLimit(`support:ip:${ip}`, SUPPORT_REQUEST_RATE_LIMIT, 24 * 60 * 60 * 1000);
    const emailResult = await rateLimit(`support:email:${claimantEmail.toLowerCase()}`, SUPPORT_REQUEST_RATE_LIMIT, 24 * 60 * 60 * 1000);

    if (!ipResult.allowed || !emailResult.allowed) {
      return tooManyRequests(
        "You've submitted too many requests. Please wait 24 hours."
      );
    }

    await connectDB();

    // Verify note exists and is password-protected
    const note = await Note.findOne({ slug: slug.toLowerCase(), namespace: "public" });
    if (!note) return notFound("Note not found at this URL");
    if (!note.passwordHash) {
      return badRequest("This note is not password-protected");
    }

    // Create support request
    await SupportRequest.create({
      type: "password_recovery",
      slug: slug.toLowerCase(),
      namespace: "public",
      claimantEmail: claimantEmail.toLowerCase(),
      ownershipProof: ownershipProof.trim(),
      status: "pending",
    });

    // Notify admin via Resend
    if (process.env.ADMIN_EMAIL && process.env.RESEND_API_KEY) {
      try {
        const { Resend } = await import("resend");
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || "noreply@notexo.in",
          to: process.env.ADMIN_EMAIL,
          subject: `[Notexo] Password Recovery Request — /${slug}`,
          html: `
            <h2>New Password Recovery Request</h2>
            <p><strong>Note:</strong> /${slug}</p>
            <p><strong>Claimant Email:</strong> ${claimantEmail}</p>
            <p><strong>Ownership Proof:</strong></p>
            <blockquote>${ownershipProof.replace(/\n/g, "<br>")}</blockquote>
            <p>Review at: ${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/admin/support</p>
          `,
        });
      } catch (emailErr) {
        console.error("Support request email failed:", emailErr);
      }
    }

    return ok({
      message: "Your request has been submitted. We'll review it within 24 hours.",
    });
  } catch (err) {
    console.error("POST /api/support/request error:", err);
    return serverError();
  }
}
