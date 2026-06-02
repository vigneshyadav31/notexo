import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { rateLimit, cleanupRateLimitStore } from "@/lib/rateLimiter";
import {
  createRazorpayOrder,
  getPlanAmountPaise,
  isValidPlanType,
  paymentsEnabled,
} from "@/lib/services/razorpayService";
import {
  ok,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  tooManyRequests,
  serverError,
} from "@/lib/api/response";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    // Payments are gated behind a launch flag — disabled returns 403.
    if (!paymentsEnabled()) {
      return forbidden("Payments are not available yet");
    }

    cleanupRateLimitStore();

    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();

    const { allowed, resetAt } = await rateLimit(
      `payment:${session.user.id}`,
      10,
      60 * 60 * 1000
    );
    if (!allowed) {
      return tooManyRequests(
        `Too many payment requests. Try again after ${new Date(resetAt).toISOString()}.`
      );
    }

    const body = await request.json().catch(() => null);
    const planType = body?.planType;

    if (!isValidPlanType(planType)) {
      return badRequest("Invalid plan type");
    }

    await connectDB();

    const user = await User.findById(session.user.id);
    if (!user) return notFound("User not found");

    // Amount is derived server-side — never trust a client-provided amount.
    const amountPaise = getPlanAmountPaise(planType);

    const { orderId, amount, currency } = await createRazorpayOrder({
      userId: user._id.toString(),
      amountPaise,
      planType,
    });

    user.lastOrderId = orderId;
    await user.save();

    return ok({
      orderId,
      amount,
      currency,
      planType,
      keyId: process.env.RAZORPAY_KEY_ID,
      prefillEmail: user.email,
    });
  } catch (err) {
    console.error("POST /api/payments/create-order error:", err);
    return serverError("Payment order creation failed");
  }
}
