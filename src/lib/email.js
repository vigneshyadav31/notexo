/**
 * Reusable email sending utilities.
 * Uses Resend SDK — requires RESEND_API_KEY env var.
 */

/**
 * Send a 6-digit OTP email.
 * @param {string} email - Recipient email
 * @param {string} otp - 6-digit OTP string
 * @param {"registration" | "password_reset"} purpose - Varies subject/body
 */
export async function sendOtpEmail(email, otp, purpose = "registration") {
  if (!process.env.RESEND_API_KEY) return;

  const subjects = {
    registration: "Notexo — Verify your email",
    password_reset: "Notexo — Password Reset Code",
  };

  const headings = {
    registration: "Verify your email",
    password_reset: "Reset your password",
  };

  const descriptions = {
    registration: "Your verification code is:",
    password_reset: "Your password reset code is:",
  };

  try {
    const { Resend } = await import("resend");
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "noreply@notexo.in",
      to: email.toLowerCase(),
      subject: subjects[purpose] || subjects.registration,
      html: `
        <div style="font-family: Inter, sans-serif; max-width: 400px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #0d0d0d;">${headings[purpose] || headings.registration}</h2>
          <p style="color: #555;">${descriptions[purpose] || descriptions.registration}</p>
          <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; text-align: center; padding: 20px; background: #f4f4f5; border-radius: 8px; margin: 16px 0;">
            ${otp}
          </div>
          <p style="color: #8c8c8c; font-size: 13px;">This code expires in 10 minutes.</p>
        </div>
      `,
    });
  } catch (emailErr) {
    console.error("Failed to send OTP email:", emailErr);
  }
}

/**
 * Notify a claimant about the outcome of their password-recovery support request.
 * Fire-and-forget — never throws.
 *
 * @param {string} email - Claimant email
 * @param {{ slug: string, outcome: "unlocked" | "rejected", resolution?: string }} info
 */
export async function sendSupportResolutionEmail(email, { slug, outcome, resolution }) {
  if (!process.env.RESEND_API_KEY || !email) return;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://notexo.in";
  const noteUrl = `${appUrl.replace(/\/$/, "")}/${slug}`;
  const unlocked = outcome === "unlocked";

  const subject = unlocked
    ? "Notexo — Your note has been unlocked"
    : "Notexo — Update on your access request";

  const heading = unlocked ? "Your note is now accessible" : "Access request declined";

  const body = unlocked
    ? `<p style="color: #555;">Our team reviewed your request and removed the password from
         <strong>notexo.in/${slug}</strong>. The note is now open — you can view and edit it again.</p>
       <p style="margin: 20px 0;">
         <a href="${noteUrl}" style="display:inline-block; background:#0d0d0d; color:#fff; text-decoration:none; padding:10px 18px; border-radius:8px; font-weight:600;">Open your note</a>
       </p>
       <p style="color:#8c8c8c; font-size:13px;">For your security, set a new password from the note's settings once you're back in.</p>`
    : `<p style="color: #555;">We reviewed your access request for <strong>notexo.in/${slug}</strong>
         but couldn't verify ownership, so it was not approved.</p>
       <p style="color:#8c8c8c; font-size:13px;">If you believe this is a mistake, you can submit a new request with more detail about the note's contents.</p>`;

  const resolutionNote =
    resolution && resolution.trim()
      ? `<p style="color:#555; border-left:3px solid #e2e2e2; padding-left:12px; margin-top:16px;"><strong>Note from our team:</strong> ${resolution}</p>`
      : "";

  try {
    const { Resend } = await import("resend");
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "noreply@notexo.in",
      to: email.toLowerCase(),
      subject,
      html: `
        <div style="font-family: Inter, sans-serif; max-width: 460px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #0d0d0d;">${heading}</h2>
          ${body}
          ${resolutionNote}
          <p style="color:#8c8c8c; font-size:12px; margin-top:24px;">— The Notexo team</p>
        </div>
      `,
    });
  } catch (emailErr) {
    console.error("Failed to send support resolution email:", emailErr);
  }
}
