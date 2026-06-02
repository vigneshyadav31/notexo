import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { CheckCircle2, CreditCard } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { isPro } from "@/lib/utils/planGating";

export const metadata = {
  title: "Billing - Notexo",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

function formatDate(date) {
  if (!date) return "Never";
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function BillingPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/dashboard/billing");

  await connectDB();

  const user = await User.findById(session.user.id)
    .select("plan planType planActivatedAt planExpiresAt")
    .lean();

  const pro = isPro(user);
  const adminEmail = process.env.ADMIN_EMAIL || "support@notexo.in";

  return (
    <div className="max-w-page mx-auto px-5 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-accent-light flex items-center justify-center">
          <CreditCard className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Billing</h1>
          <p className="text-sm text-text-secondary mt-1">Manage your Notexo plan.</p>
        </div>
      </div>

      <div className="bg-surface border border-border-default rounded-lg p-5 max-w-2xl">
        {pro ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-success" />
              <h2 className="text-lg font-bold text-text-primary">Your Plan: Pro</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 text-sm">
              <p className="text-text-secondary">Plan Type: <span className="font-semibold text-text-primary capitalize">{user?.planType || "Pro"}</span></p>
              <p className="text-text-secondary">Activated: <span className="font-semibold text-text-primary">{formatDate(user?.planActivatedAt)}</span></p>
              <p className="text-text-secondary">Expires: <span className="font-semibold text-text-primary">{user?.planType === "lifetime" ? "Never (Lifetime)" : formatDate(user?.planExpiresAt)}</span></p>
            </div>
            <div className="pt-3 border-t border-border-default">
              <p className="text-sm text-text-secondary">
                Need help? Visit <Link href="/support" className="text-accent hover:text-accent-hover font-medium">support</Link>.
              </p>
              <p className="text-sm text-text-secondary mt-2">
                To cancel your subscription, contact us at <span className="font-medium text-text-primary">{adminEmail}</span>.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-text-primary">Your Plan: Free</h2>
            <p className="text-sm text-text-secondary">Upgrade to Pro for unlimited private notes, unlimited share links, and PDF export.</p>
            <Link href="/pricing" className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast">
              Upgrade to Pro
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
