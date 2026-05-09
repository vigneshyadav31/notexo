import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import AccessRequest from "@/models/AccessRequest";
import Note from "@/models/note";
import { isValidObjectId, isValidPermission } from "@/lib/utils/validation";
import { ok, badRequest, unauthorized, forbidden, notFound, serverError } from "@/lib/api/response";

/**
 * PATCH /api/access-requests/[id]
 * Actions: "approve" | "reject" | "revoke"
 * Body: { action, permission?, expiresAt? }
 */

export async function PATCH(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();

    const { id } = await params;
    if (!isValidObjectId(id)) return badRequest("Invalid request ID format");

    const body = await request.json();
    const { action, permission = "view", expiresAt } = body;

    if (!["approve", "reject", "revoke"].includes(action)) {
      return badRequest("Invalid action — must be approve, reject, or revoke");
    }

    if (action === "approve" && !isValidPermission(permission)) {
      return badRequest("permission must be 'view' or 'edit'");
    }

    await connectDB();

    const accessRequest = await AccessRequest.findById(id);
    if (!accessRequest) return notFound("Request not found");

    const note = await Note.findById(accessRequest.noteId);
    if (!note || note.ownerId?.toString() !== session.user.id) return forbidden();

    if (action === "approve") {
      const existingShare = note.sharedWith.find(
        (s) => s.userId?.toString() === accessRequest.requestedBy.toString()
      );

      if (existingShare) {
        existingShare.permission = permission;
        existingShare.expiresAt = expiresAt ? new Date(expiresAt) : null;
      } else {
        note.sharedWith.push({
          userId: accessRequest.requestedBy,
          permission,
          expiresAt: expiresAt ? new Date(expiresAt) : null,
        });
      }

      await note.save();
      accessRequest.status = "approved";
      accessRequest.resolvedPermission = permission;
      accessRequest.resolvedExpiry = expiresAt ? new Date(expiresAt) : null;
    } else if (action === "reject") {
      accessRequest.status = "rejected";
    } else if (action === "revoke") {
      // Remove from sharedWith
      note.sharedWith = note.sharedWith.filter(
        (s) => s.userId?.toString() !== accessRequest.requestedBy.toString()
      );
      await note.save();
      accessRequest.status = "revoked";
    }

    accessRequest.resolvedAt = new Date();
    await accessRequest.save();

    return ok();
  } catch (err) {
    console.error("PATCH /api/access-requests/[id] error:", err);
    return serverError();
  }
}
