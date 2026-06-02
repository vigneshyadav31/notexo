import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import {
  fetchRazorpayPayment,
  verifyPaymentSignature,
  getPlanExpiry,
  isValidPlanType,
  paymentsEnabled,
} from "@/lib/services/razorpayService";
import {
  ok,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  serverError,
} from "@/lib/api/response";

export const dynamic = "force-dynamic";

/**
 * POST /api/payments/verify
 * Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
 * Called from the Razorpay checkout success handler. The webhook remains the
 * authoritative activation path; this gives the user instant confirmation.
 */
export async function POST(request) {
  try {
    if (!paymentsEnabled()) return forbidden("Payments are not available yet");

    const session = await getServerSession(authOptions);
    if (!session) return unauthorized();

    const body = await request.json().catch(() => null);
    const orderId = body?.razorpay_order_id;
    const paymentId = body?.razorpay_payment_id;
    const signature = body?.razorpay_signature;

    if (!orderId || !paymentId || !signature) {
      return badRequest("Missing payment confirmation fields");
    }

    // 1. The signature proves the response came from Razorpay for this order.
    if (!verifyPaymentSignature({ orderId, paymentId, signature })) {
      return badRequest("Invalid payment signature");
    }

    await connectDB();

    const user = await User.findById(session.user.id);
    if (!user) return notFound("User not found");

    // 2. Re-fetch the payment from Razorpay — never trust client-reported status.
    const payment = await fetchRazorpayPayment(paymentId);

    if (payment.order_id !== orderId) {
      return badRequest("Payment does not match order");
    }
    if (!["captured", "authorized"].includes(payment.status)) {
      return ok({ success: false, message: "Payment not completed" });
    }

    // 3. Ownership: the order's notes.user_id (set server-side) must be this user,
    //    and it must be the order we issued to them.
    const taggedUserId = payment.notes?.user_id;
    if (taggedUserId !== session.user.id || user.lastOrderId !== orderId) {
      return forbidden("This payment does not belong to your account");
    }

    const planType = payment.notes?.plan_type;
    if (!isValidPlanType(planType)) {
      return badRequest("Unable to determine paid plan type");
    }

    // 4. Idempotent: if this exact payment already activated the plan, return it.
    if (user.plan === "pro" && user.lastPaymentId === paymentId) {
      return ok({ plan: user.plan, planType: user.planType, planExpiresAt: user.planExpiresAt });
    }

    user.plan = "pro";
    user.planType = planType;
    user.planActivatedAt = new Date();
    user.planExpiresAt = getPlanExpiry(planType);
    user.lastPaymentId = paymentId;
    await user.save();

    return ok({ plan: user.plan, planType: user.planType, planExpiresAt: user.planExpiresAt });
  } catch (err) {
    console.error("POST /api/payments/verify error:", err);
    return serverError("Payment verification failed");
  }
}
