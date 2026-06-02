import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Note from "@/models/note";
import AccessRequest from "@/models/AccessRequest";
import { getAdminSession } from "@/lib/utils/admin";
import { sanitizeUser } from "@/lib/utils/sanitize";
import { isValidObjectId } from "@/lib/utils/validation";
import { ok, badRequest, forbidden, notFound, serverError } from "@/lib/api/response";

/**
 * GET /api/admin/users/[id] — full user details + note count
 * DELETE /api/admin/users/[id] — cascade delete user + notes + sharedWith entries
 */

export async function GET(request, { params }) {
  try {
    const session = await getAdminSession();
    if (!session) return forbidden("Admin access required");

    const { id } = await params;
    if (!isValidObjectId(id)) return badRequest("Invalid user ID format");

    await connectDB();

    const user = await User.findById(id);
    if (!user) return notFound("User not found");

    const noteCount = await Note.countDocuments({ ownerId: id });

    return ok({
      user: {
        ...sanitizeUser(user),
        noteCount,
      },
    });
  } catch (err) {
    console.error("GET /api/admin/users/[id] error:", err);
    return serverError();
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await getAdminSession();
    if (!session) return forbidden("Admin access required");

    const { id } = await params;
    if (!isValidObjectId(id)) return badRequest("Invalid user ID format");

    await connectDB();

    const user = await User.findById(id);
    if (!user) return notFound("User not found");

    // Don't allow deleting the admin
    if (user.email === process.env.ADMIN_EMAIL) {
      return forbidden("Cannot delete admin user");
    }

    // Delete all notes owned by this user
    await Note.deleteMany({ ownerId: id });

    // Remove all sharedWith entries referencing this userId across all notes
    await Note.updateMany(
      { "sharedWith.userId": id },
      { $pull: { sharedWith: { userId: id } } }
    );

    // Delete all access requests by or for this user
    await AccessRequest.deleteMany({
      $or: [{ requestedBy: id }],
    });

    // Delete the user
    await User.findByIdAndDelete(id);

    return ok({ message: "User deleted" });
  } catch (err) {
    console.error("DELETE /api/admin/users/[id] error:", err);
    return serverError();
  }
}
