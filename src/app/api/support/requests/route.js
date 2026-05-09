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
 * GET /api/support/requests — list all pending support requests (admin only)
 */

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();
    if (!isAdmin(session)) return forbidden("Admin access required");

    await connectDB();

    const requests = await SupportRequest.find({ status: "pending" })
      .sort({ createdAt: -1 })
      .lean();

    return ok({
      requests: requests.map((r) => ({
        _id: r._id.toString(),
        slug: r.slug,
        namespace: r.namespace,
        claimantEmail: r.claimantEmail,
        ownershipProof: r.ownershipProof,
        status: r.status,
        createdAt: r.createdAt,
      })),
    });
  } catch (err) {
    console.error("GET /api/support/requests error:", err);
    return serverError();
  }
}
