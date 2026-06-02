import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Note from "@/models/note";
import { getAdminSession } from "@/lib/utils/admin";
import { sanitizeUser } from "@/lib/utils/sanitize";
import { unauthorized, forbidden, badRequest, serverError, ok } from "@/lib/api/response";

/**
 * GET /api/admin/users?search=&page=&limit=
 * Admin-only: paginated user list with note counts.
 */
export async function GET(request) {
  try {
    const session = await getAdminSession();
    if (!session) return forbidden("Admin access required");

    await connectDB();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "50", 10)));
    const skip = (page - 1) * limit;

    // Build query
    let query = {};
    if (search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query = {
        $or: [{ username: regex }, { email: regex }],
      };
    }

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(query),
    ]);

    // Get note counts for each user
    const userIds = users.map((u) => u._id);
    const noteCounts = await Note.aggregate([
      { $match: { ownerId: { $in: userIds } } },
      { $group: { _id: "$ownerId", count: { $sum: 1 } } },
    ]);
    const noteCountMap = Object.fromEntries(
      noteCounts.map((nc) => [nc._id.toString(), nc.count])
    );

    return ok({
      users: users.map((u) => ({
        ...sanitizeUser(u),
        noteCount: noteCountMap[u._id.toString()] || 0,
      })),
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("GET /api/admin/users error:", err);
    return serverError();
  }
}
