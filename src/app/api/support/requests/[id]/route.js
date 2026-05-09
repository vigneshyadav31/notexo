import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import SupportRequest from "@/models/SupportRequest";
import Note from "@/models/note";
import { isValidObjectId } from "@/lib/utils/validation";
import { ok, badRequest, unauthorized, forbidden, notFound, serverError } from "@/lib/api/response";

function isAdmin(session) {
  return (
    session?.user?.isAdmin === true ||
    session?.user?.email === process.env.ADMIN_EMAIL
  );
}

/**
 * PATCH /api/support/requests/[id] — resolve or reject a support request (admin only)
 * Body: { status: "resolved"|"rejected", resolution?, removePassword? }
 */

export async function PATCH(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();
    if (!isAdmin(session)) return forbidden("Admin access required");

    const { id } = await params;
    if (!isValidObjectId(id)) return badRequest("Invalid request ID format");

    const body = await request.json();
    const { status, resolution, removePassword } = body;

    if (!["resolved", "rejected"].includes(status)) {
      return badRequest("status must be resolved or rejected");
    }

    await connectDB();

    const supportRequest = await SupportRequest.findById(id);
    if (!supportRequest) return notFound("Support request not found");

    supportRequest.status = status;
    supportRequest.resolution = resolution || null;
    supportRequest.resolvedAt = new Date();
    await supportRequest.save();

    // If resolved and admin chose to remove password, clear it
    if (status === "resolved" && removePassword) {
      await Note.findOneAndUpdate(
        { slug: supportRequest.slug, namespace: supportRequest.namespace },
        { $unset: { passwordHash: "" } }
      );
    }

    return ok({ message: `Request ${status}` });
  } catch (err) {
    console.error("PATCH /api/support/requests/[id] error:", err);
    return serverError();
  }
}
