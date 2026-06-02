import crypto from "crypto";

/**
 * Razorpay integration (one-time Orders + Checkout).
 * Server talks to Razorpay over REST with Basic auth — no SDK dependency.
 * Amounts are handled in paise (the smallest INR unit), matching Razorpay.
 */

const API_BASE = "https://api.razorpay.com/v1";

const PLAN_AMOUNT_ENV_KEYS = {
  monthly: "PLAN_MONTHLY_AMOUNT",
  yearly: "PLAN_YEARLY_AMOUNT",
  lifetime: "PLAN_LIFETIME_AMOUNT",
};

/** Whether the payment flow is live. Defaults to OFF until explicitly enabled. */
export function paymentsEnabled() {
  return process.env.PAYMENTS_ENABLED === "true";
}

export function isValidPlanType(planType) {
  return ["monthly", "yearly", "lifetime"].includes(planType);
}

function getKeys() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error("Razorpay credentials are not configured");
  }
  return { keyId, keySecret };
}

function authHeader() {
  const { keyId, keySecret } = getKeys();
  const token = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  return `Basic ${token}`;
}

/** Amount in paise (integer), read server-side from env — never from the client. */
export function getPlanAmountPaise(planType) {
  const envKey = PLAN_AMOUNT_ENV_KEYS[planType];
  if (!envKey) throw new Error("Invalid plan type");

  const paise = Number(process.env[envKey]);
  if (!Number.isInteger(paise) || paise <= 0) {
    throw new Error(`${envKey} must be a positive integer in INR paise`);
  }
  return paise;
}

/**
 * Create a Razorpay order. Metadata (user id, plan) is stored in `notes` so it
 * comes back on the verify call and the webhook — the receipt stays short
 * (Razorpay caps receipts at 40 chars).
 */
export async function createRazorpayOrder({ userId, amountPaise, planType, currency = "INR" }) {
  const receipt = `nx_${Date.now().toString(36)}`;

  const res = await fetch(`${API_BASE}/orders`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency,
      receipt,
      notes: { user_id: userId, plan_type: planType },
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.description || `Razorpay order creation failed: ${res.status}`);
  }

  const data = await res.json();
  return { orderId: data.id, amount: data.amount, currency: data.currency };
}

export async function fetchRazorpayPayment(paymentId) {
  const res = await fetch(`${API_BASE}/payments/${encodeURIComponent(paymentId)}`, {
    method: "GET",
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.description || `Razorpay payment fetch failed: ${res.status}`);
  }
  return res.json();
}

function timingSafeEqualHex(a, b) {
  try {
    const bufA = Buffer.from(a, "utf8");
    const bufB = Buffer.from(b, "utf8");
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

/**
 * Verify the checkout handler signature:
 * HMAC_SHA256(`${order_id}|${payment_id}`, key_secret) === razorpay_signature
 */
export function verifyPaymentSignature({ orderId, paymentId, signature }) {
  if (!orderId || !paymentId || !signature) return false;
  const { keySecret } = getKeys();
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return timingSafeEqualHex(signature, expected);
}

/**
 * Verify a Razorpay webhook signature:
 * HMAC_SHA256(rawBody, webhook_secret) === x-razorpay-signature
 */
export function verifyWebhookSignature(rawBody, signature) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !rawBody || !signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return timingSafeEqualHex(signature, expected);
}

export function getPlanExpiry(planType) {
  const now = new Date();
  switch (planType) {
    case "monthly":
      return new Date(now.setMonth(now.getMonth() + 1));
    case "yearly":
      return new Date(now.setFullYear(now.getFullYear() + 1));
    case "lifetime":
      return null;
    default:
      return null;
  }
}
