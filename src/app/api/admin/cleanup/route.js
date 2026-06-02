import { connectDB } from "@/lib/mongodb";
import { runDatabaseCleanup } from "@/lib/db/cleanup";
import { getAdminSession } from "@/lib/utils/admin";
import { ok, forbidden, serverError } from "@/lib/api/response";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const session = await getAdminSession();
    if (!session) return forbidden("Admin access required");

    await connectDB();
    await runDatabaseCleanup();

    return ok();
  } catch (err) {
    console.error("POST /api/admin/cleanup error:", err);
    return serverError("Database cleanup failed");
  }
}
