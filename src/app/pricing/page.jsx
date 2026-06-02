import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isPro } from "@/lib/utils/planGating";
import { paymentsEnabled } from "@/lib/services/razorpayService";
import PricingPlans from "@/components/payments/PricingPlans";
import PricingComingSoon from "@/components/payments/PricingComingSoon";

export const metadata = {
  title: "Pricing — Notexo | Free Online Notepad",
  description:
    "Notexo is free to use. A Pro plan with extra power is coming soon. Create unlimited public notes instantly — no login required.",
  alternates: { canonical: "https://notexo.in/pricing" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Pricing — Notexo | Free Online Notepad",
    description: "Notexo is free to use. A Pro plan is coming soon.",
    url: "https://notexo.in/pricing",
    siteName: "Notexo",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pricing — Notexo | Free Online Notepad",
    description: "Notexo is free to use. A Pro plan is coming soon.",
    images: ["/og-image.png"],
  },
};

export default async function PricingPage() {
  const enabled = paymentsEnabled();

  // Until payments go live, reveal no pricing — show the coming-soon view.
  if (!enabled) {
    return (
      <div className="max-w-page mx-auto px-5 lg:px-8 py-12 md:py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-extrabold text-text-primary mb-3">
            Pricing
          </h1>
          <p className="text-lg text-text-secondary">
            Notexo is free to use. A Pro plan is on the way.
          </p>
        </div>
        <PricingComingSoon />
      </div>
    );
  }

  const session = await getServerSession(authOptions);
  const userPlan = session?.user?.plan || "free";
  const isUserPro = Boolean(session?.user && isPro(session.user));
  const foundingMemberSold = parseInt(process.env.FOUNDING_MEMBER_SOLD || "0", 10);
  const foundingMemberLimit = parseInt(process.env.FOUNDING_MEMBER_LIMIT || "100", 10);
  const foundingMemberRemaining = Math.max(0, foundingMemberLimit - foundingMemberSold);
  const isFoundingDealActive = foundingMemberRemaining > 0;

  return (
    <div className="max-w-page mx-auto px-5 lg:px-8 py-12 md:py-16">
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-extrabold text-text-primary mb-3">
          Simple, Transparent Pricing
        </h1>
        <p className="text-lg text-text-secondary">
          Start free. Upgrade when you need more.
        </p>
      </div>

      <PricingPlans
        isLoggedIn={Boolean(session?.user)}
        isUserPro={isUserPro}
        userPlan={userPlan}
        userPlanType={session?.user?.planType || null}
        foundingMemberRemaining={foundingMemberRemaining}
        foundingMemberLimit={foundingMemberLimit}
        isFoundingDealActive={isFoundingDealActive}
      />
    </div>
  );
}
