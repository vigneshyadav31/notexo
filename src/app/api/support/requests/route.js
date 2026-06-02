import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import SupportRequest from "@/models/SupportRequest";
import { ok, unauthorized, forbidden, serverError } from "@/lib/api/response";

function isAdmin(session) {
  return (
    session?.user?.isAdmin === true ||
    session?.user?.email === process.env.ADMIN_EMAIL
  );
}

/**
 * GET /api/support/requests?status=&page=&limit=
 * Admin-only: paginated support requests list.
 */
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();
    if (!isAdmin(session)) return forbidden("Admin access required");

    await connectDB();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "50", 10)));
    const skip = (page - 1) * limit;

    let query = {};
    if (status && ["pending", "resolved", "rejected"].includes(status)) {
      query.status = status;
    }

    const [requests, total] = await Promise.all([
      SupportRequest.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      SupportRequest.countDocuments(query),
    ]);

    return ok({
      requests: requests.map((r) => ({
        _id: r._id.toString(),
        slug: r.slug,
        namespace: r.namespace,
        claimantEmail: r.claimantEmail,
        ownershipProof: r.ownershipProof,
        status: r.status,
        resolution: r.resolution,
        resolvedAt: r.resolvedAt,
        createdAt: r.createdAt,
      })),
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("GET /api/support/requests error:", err);
    return serverError();
  }
}
