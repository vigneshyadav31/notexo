import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import PaymentSuccessClient from "./PaymentSuccessClient";

export const metadata = {
  title: "Payment Success - Notexo",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-lg mx-auto px-5 py-20 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-accent mx-auto mb-4" />
          <p className="text-sm text-text-secondary">Loading payment status...</p>
        </div>
      }
    >
      <PaymentSuccessClient />
    </Suspense>
  );
}
