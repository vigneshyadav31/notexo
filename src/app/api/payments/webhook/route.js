import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import WebhookLog from "@/models/WebhookLog";
import {
  getPlanExpiry,
  isValidPlanType,
  verifyWebhookSignature,
} from "@/lib/services/razorpayService";
import { ok, badRequest, unauthorized, serverError } from "@/lib/api/response";

export const dynamic = "force-dynamic";

// Events that should activate a plan.
const SUCCESS_EVENTS = new Set(["payment.captured", "order.paid"]);

function sanitizeWebhookPayload(value) {
  if (Array.isArray(value)) return value.map(sanitizeWebhookPayload);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !/(card|cvv|pan|vpa|token)/i.test(key))
      .map(([key, entry]) => [key, sanitizeWebhookPayload(entry)])
  );
}

function getPaymentEntity(payload) {
  return payload?.payload?.payment?.entity || payload?.payload?.order?.entity || {};
}

async function updateLog(log, fields) {
  if (!log) return;
  Object.assign(log, fields);
  await log.save();
}

export async function POST(request) {
  // Raw body first — required for signature verification.
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  const eventId = request.headers.get("x-razorpay-event-id");

  let log = null;

  try {
    const signatureValid = verifyWebhookSignature(rawBody, signature);

    await connectDB();

    if (!signatureValid) {
      await WebhookLog.create({
        eventType: "INVALID_SIGNATURE",
        idempotencyKey: eventId,
        payload: {},
        signatureValid: false,
        processed: false,
        error: "Invalid signature",
      });
      return unauthorized("Invalid signature");
    }

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      await WebhookLog.create({
        eventType: "INVALID_JSON",
        idempotencyKey: eventId,
        payload: {},
        signatureValid: true,
        processed: false,
        error: "Invalid JSON payload",
      });
      return badRequest("Invalid JSON payload");
    }

    const eventType = payload?.event || null;
    const entity = getPaymentEntity(payload);
    const orderId = entity?.order_id || entity?.id || null;
    const paymentId = entity?.id || null;
    const idempotencyKey = eventId || paymentId;

    log = await WebhookLog.create({
      orderId,
      eventType,
      idempotencyKey,
      payload: sanitizeWebhookPayload(payload),
      signatureValid: true,
      processed: false,
      error: null,
    });

    // Idempotency — drop replays of an already-processed event.
    if (idempotencyKey) {
      const duplicate = await WebhookLog.findOne({
        _id: { $ne: log._id },
        idempotencyKey,
        signatureValid: true,
        processed: true,
      }).lean();
      if (duplicate) {
        await updateLog(log, { processed: true, error: "Duplicate webhook" });
        return ok({ received: true, duplicate: true });
      }
    }

    if (!SUCCESS_EVENTS.has(eventType)) {
      await updateLog(log, { processed: true, error: `Ignored event: ${eventType || "unknown"}` });
      return ok({ received: true, ignored: true });
    }

    const planType = entity?.notes?.plan_type;
    if (!isValidPlanType(planType)) {
      await updateLog(log, { error: "Invalid plan type" });
      return badRequest("Invalid plan type");
    }

    const userId = entity?.notes?.user_id;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      await updateLog(log, { error: "Invalid user ID" });
      return badRequest("Invalid user ID");
    }

    const user = await User.findById(userId);
    if (!user) {
      await updateLog(log, { error: "User not found" });
      return badRequest("User not found");
    }

    // Defense: the order must be the one we issued to this user.
    if (orderId && user.lastOrderId && user.lastOrderId !== orderId) {
      await updateLog(log, { error: "Order does not match user's latest order" });
      return badRequest("Order mismatch");
    }

    user.plan = "pro";
    user.planType = planType;
    user.planActivatedAt = new Date();
    user.planExpiresAt = getPlanExpiry(planType);
    if (paymentId) user.lastPaymentId = paymentId;
    await user.save();

    await updateLog(log, { processed: true });
    return ok({ received: true });
  } catch (err) {
    console.error("POST /api/payments/webhook error:", err);
    await updateLog(log, { error: err.message || "Webhook processing failed" }).catch(
      console.error
    );
    return serverError("Webhook processing failed");
  }
}
