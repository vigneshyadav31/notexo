"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";

const PAYMENTS_ENABLED = process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true";
const RAZORPAY_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const existing = document.querySelector(`script[src="${RAZORPAY_SCRIPT}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function UpgradeButton({
  planType,
  label,
  className = "inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50",
  disabled = false,
}) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);

  // Payments not live yet — show a non-actionable "coming soon" button.
  if (!PAYMENTS_ENABLED) {
    return (
      <button
        type="button"
        disabled
        aria-disabled="true"
        className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold bg-subtle text-text-tertiary rounded-lg cursor-not-allowed"
      >
        Coming soon
      </button>
    );
  }

  const handleUpgrade = async () => {
    if (disabled || loading) return;

    if (status !== "authenticated" || !session?.user) {
      router.push("/login?callbackUrl=/pricing");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planType }),
      });

      if (res.status === 401) {
        router.push("/login?callbackUrl=/pricing");
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.message || "Unable to start checkout");
        return;
      }

      const scriptOk = await loadRazorpayScript();
      if (!scriptOk || !window.Razorpay) {
        toast.error("Could not load the payment gateway");
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        order_id: data.orderId,
        amount: data.amount,
        currency: data.currency,
        name: "Notexo",
        description: `Notexo ${data.planType} plan`,
        prefill: { email: data.prefillEmail },
        theme: { color: "#7c3aed" },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (verifyRes.ok && verifyData.success !== false) {
              router.push(`/payment/success?status=success&plan=${encodeURIComponent(data.planType)}`);
            } else {
              router.push("/payment/success?status=failed");
            }
          } catch {
            router.push("/payment/success?status=failed");
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });
      rzp.open();
    } catch (err) {
      console.error("Upgrade checkout error:", err);
      toast.error("Unable to open checkout");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button onClick={handleUpgrade} disabled={disabled || loading} className={className}>
      {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
      {label}
    </button>
  );
}
