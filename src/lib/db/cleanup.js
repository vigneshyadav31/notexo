import Note from "@/models/note";
import ShareLink from "@/models/ShareLink";
import AccessRequest from "@/models/AccessRequest";
import User from "@/models/User";

export async function runDatabaseCleanup() {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  await Promise.all([
    Note.deleteMany({ expiresAt: { $lt: now, $ne: null } }),
    ShareLink.deleteMany({ isRevoked: true }),
    ShareLink.deleteMany({ expiresAt: { $lt: now, $ne: null } }),
    AccessRequest.deleteMany({
      status: { $in: ["rejected", "revoked"] },
      resolvedAt: { $lt: thirtyDaysAgo },
    }),
    User.deleteMany({
      emailVerified: false,
      createdAt: { $lt: oneDayAgo },
      provider: "credentials",
    }),
  ]);
}
