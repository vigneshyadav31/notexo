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
