import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { unauthorized } from "@/lib/api/response";

/**
 * withAuth — wraps a route handler and injects the session.
 * Returns 401 Unauthorized if no session exists.
 *
 * Usage:
 *   export const GET = withAuth(async (request, context, session) => { ... });
 */
export function withAuth(handler) {
  return async (request, context) => {
    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();
    return handler(request, context, session);
  };
}
