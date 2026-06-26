import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import SupportRequest from "@/models/SupportRequest";
import Note from "@/models/note";
import { isValidObjectId } from "@/lib/utils/validation";
import { sendSupportResolutionEmail } from "@/lib/email";
import { ok, badRequest, unauthorized, forbidden, notFound, serverError } from "@/lib/api/response";

function isAdmin(session) {
  return (
    session?.user?.isAdmin === true ||
    session?.user?.email === process.env.ADMIN_EMAIL
  );
}

/**
 * PATCH /api/support/requests/[id]
 * Body: { action: "unlock" | "reject", resolution? }
 */
export async function PATCH(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();
    if (!isAdmin(session)) return forbidden("Admin access required");

    const { id } = await params;
    if (!isValidObjectId(id)) return badRequest("Invalid request ID format");

    const body = await request.json();
    const { action, resolution } = body;

    if (!["unlock", "reject"].includes(action)) {
      return badRequest("action must be 'unlock' or 'reject'");
    }

    await connectDB();

    const supportRequest = await SupportRequest.findById(id);
    if (!supportRequest) return notFound("Support request not found");

    if (action === "unlock") {
      // Find the note and remove password
      const note = await Note.findOne({
        slug: supportRequest.slug,
        namespace: supportRequest.namespace || "public",
      });
      if (!note) return notFound("Note no longer exists");

      // Permanently remove the password — note becomes open
      note.passwordHash = null;
      await note.save();

      // Update the support request
      supportRequest.status = "resolved";
      supportRequest.resolvedAt = new Date();
      supportRequest.resolution = resolution || "Password removed by admin";
      await supportRequest.save();

      // Notify the claimant their note was unlocked (fire-and-forget).
      sendSupportResolutionEmail(supportRequest.claimantEmail, {
        slug: supportRequest.slug,
        outcome: "unlocked",
        resolution,
      }).catch(console.error);

      return ok({ message: "Note unlocked — password removed" });
    }

    if (action === "reject") {
      supportRequest.status = "rejected";
      supportRequest.resolvedAt = new Date();
      supportRequest.resolution = resolution || "Request rejected";
      await supportRequest.save();

      // Notify the claimant their request was declined (fire-and-forget).
      sendSupportResolutionEmail(supportRequest.claimantEmail, {
        slug: supportRequest.slug,
        outcome: "rejected",
        resolution,
      }).catch(console.error);

      return ok({ message: "Request rejected" });
    }
  } catch (err) {
    console.error("PATCH /api/support/requests/[id] error:", err);
    return serverError();
  }
}

/**
 * DELETE /api/support/requests/[id]
 * Admin-only: hard-delete a support request.
 */
export async function DELETE(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();
    if (!isAdmin(session)) return forbidden("Admin access required");

    const { id } = await params;
    if (!isValidObjectId(id)) return badRequest("Invalid request ID format");

    await connectDB();

    const result = await SupportRequest.findByIdAndDelete(id);
    if (!result) return notFound("Support request not found");

    return ok({ success: true });
  } catch (err) {
    console.error("DELETE /api/support/requests/[id] error:", err);
    return serverError();
  }
}
