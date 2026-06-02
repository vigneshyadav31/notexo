import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

/**
 * Returns session if request is from the admin user, null otherwise.
 * Admin is determined by session.user.email === process.env.ADMIN_EMAIL.
 */
export async function getAdminSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return null;
  if (session.user.email !== process.env.ADMIN_EMAIL) return null;
  return session;
}
