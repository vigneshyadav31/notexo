import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { getSharedWithMe } from "@/lib/services/accessService";
import { ok, unauthorized, serverError } from "@/lib/api/response";

/**
 * GET /api/notes/shared-with-me
 * Returns notes shared with the current user.
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();

    await connectDB();

    const notes = await getSharedWithMe(session.user.id);

    return ok({ notes });
  } catch (err) {
    console.error("GET /api/notes/shared-with-me error:", err);
    return serverError();
  }
}
