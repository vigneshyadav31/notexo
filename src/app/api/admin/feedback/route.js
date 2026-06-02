import { connectDB } from "@/lib/mongodb";
import Feedback from "@/models/Feedback";
import { getAdminSession } from "@/lib/utils/admin";
import { ok, forbidden, serverError } from "@/lib/api/response";

/**
 * GET /api/admin/feedback?type=&page=&limit=
 * Admin-only: paginated feedback list.
 */
export async function GET(request) {
  try {
    const session = await getAdminSession();
    if (!session) return forbidden("Admin access required");

    await connectDB();

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "50", 10)));
    const skip = (page - 1) * limit;

    let query = {};
    if (type && ["bug", "feature", "general", "domain_whitelist"].includes(type)) {
      query.type = type;
    }

    const [items, total] = await Promise.all([
      Feedback.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Feedback.countDocuments(query),
    ]);

    return ok({
      feedback: items.map((f) => ({
        _id: f._id.toString(),
        type: f.type,
        message: f.message,
        email: f.email,
        domain: f.domain,
        page: f.page,
        createdAt: f.createdAt,
      })),
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("GET /api/admin/feedback error:", err);
    return serverError();
  }
}
