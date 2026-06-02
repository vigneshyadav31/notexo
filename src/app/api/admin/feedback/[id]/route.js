import { connectDB } from "@/lib/mongodb";
import Feedback from "@/models/Feedback";
import { getAdminSession } from "@/lib/utils/admin";
import { isValidObjectId } from "@/lib/utils/validation";
import { ok, badRequest, forbidden, notFound, serverError } from "@/lib/api/response";

/**
 * DELETE /api/admin/feedback/[id]
 * Admin-only: hard-delete a feedback document.
 */
export async function DELETE(request, { params }) {
  try {
    const session = await getAdminSession();
    if (!session) return forbidden("Admin access required");

    const { id } = await params;
    if (!isValidObjectId(id)) return badRequest("Invalid feedback ID format");

    await connectDB();

    const result = await Feedback.findByIdAndDelete(id);
    if (!result) return notFound("Feedback not found");

    return ok({ success: true });
  } catch (err) {
    console.error("DELETE /api/admin/feedback/[id] error:", err);
    return serverError();
  }
}
