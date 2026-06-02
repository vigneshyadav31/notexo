import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import WebhookLog from "@/models/WebhookLog";
import { getAdminSession } from "@/lib/utils/admin";
import { ok, forbidden, serverError } from "@/lib/api/response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) return forbidden("Admin access required");

    await connectDB();

    const [totalPro, monthly, yearly, lifetime, recentWebhooks] = await Promise.all([
      User.countDocuments({ plan: "pro" }),
      User.countDocuments({ plan: "pro", planType: "monthly" }),
      User.countDocuments({ plan: "pro", planType: "yearly" }),
      User.countDocuments({ plan: "pro", planType: "lifetime" }),
      WebhookLog.find({})
        .sort({ createdAt: -1 })
        .limit(50)
        .select("orderId eventType processed signatureValid error createdAt")
        .lean(),
    ]);

    return ok({
      totalPro,
      byPlanType: { monthly, yearly, lifetime },
      recentWebhooks: recentWebhooks.map((log) => ({
        _id: log._id.toString(),
        orderId: log.orderId,
        eventType: log.eventType,
        processed: log.processed,
        signatureValid: log.signatureValid,
        error: log.error,
        createdAt: log.createdAt,
      })),
    });
  } catch (err) {
    console.error("GET /api/admin/payments error:", err);
    return serverError("Failed to load payments overview");
  }
}
