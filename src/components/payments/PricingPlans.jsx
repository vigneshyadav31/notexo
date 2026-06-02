"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, X, Crown, Sparkles } from "lucide-react";
import UpgradeButton from "@/components/payments/UpgradeButton";

const freeFeatures = [
  { text: "Unlimited public notes", included: true },
  { text: "3 private notes", included: true },
  { text: "Password protection", included: true },
  { text: "Auto-expiry", included: true },
  { text: "2 share links per note", included: true },
  { text: "PDF export", included: false, note: "Pro only" },
  { text: "Unlimited private notes", included: false, note: "Pro only" },
  { text: "Unlimited share links", included: false, note: "Pro only" },
];

const proFeatures = [
  "Everything in Free",
  "Unlimited private notes",
  "Unlimited share links",
  "PDF export - unlimited",
  "Priority support",
  "No ads",
];

function FeatureItem({ feature }) {
  if (typeof feature === "string") {
    return (
      <li className="flex items-start gap-2 text-sm text-text-secondary">
        <Check className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
        <span>{feature}</span>
      </li>
    );
  }

  const Icon = feature.included ? Check : X;
  return (
    <li className={`flex items-start gap-2 text-sm ${feature.included ? "text-text-secondary" : "text-text-tertiary line-through"}`}>
      <Icon className={`w-4 h-4 flex-shrink-0 mt-0.5 ${feature.included ? "text-success" : "text-text-tertiary"}`} />
      <span>
        {feature.text}
        {feature.note && <span className="ml-1 no-underline text-xs text-text-tertiary">({feature.note})</span>}
      </span>
    </li>
  );
}

function DisabledButton({ children }) {
  return (
    <button
      disabled
      className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold bg-subtle text-text-tertiary rounded-lg cursor-not-allowed"
    >
      {children}
    </button>
  );
}

export default function PricingPlans({
  isLoggedIn,
  isUserPro,
  userPlanType,
  foundingMemberRemaining,
  foundingMemberLimit,
  isFoundingDealActive,
}) {
  const [billingCycle, setBillingCycle] = useState("yearly");
  const sold = Math.max(0, foundingMemberLimit - foundingMemberRemaining);
  const soldPercent = foundingMemberLimit > 0 ? Math.min(100, Math.round((sold / foundingMemberLimit) * 100)) : 0;
  const soldSegments = Math.ceil(soldPercent / 10);
  const selectedPlan = billingCycle === "monthly"
    ? { type: "monthly", price: "\u20B949", suffix: "/month", label: "Subscribe Monthly" }
    : { type: "yearly", price: "\u20B9399", suffix: "/year", label: "Subscribe Yearly" };

  return (
    <div className="space-y-8">
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="bg-surface border border-border-default rounded-lg p-5 flex flex-col">
          <h2 className="text-lg font-bold text-text-primary">Free</h2>
          <div className="mt-3 mb-5">
            <span className="text-3xl font-extrabold text-text-primary">&#8377;0</span>
            <span className="text-sm text-text-tertiary"> / forever</span>
          </div>
          <ul className="space-y-2.5 mb-6 flex-1">
            {freeFeatures.map((feature) => (
              <FeatureItem key={feature.text} feature={feature} />
            ))}
          </ul>
          {isLoggedIn ? (
            <DisabledButton>{isUserPro ? "Included" : "Current Plan"}</DisabledButton>
          ) : (
            <Link
              href="/register"
              className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
            >
              Get Started Free
            </Link>
          )}
        </div>

        {isFoundingDealActive && (
          <div className="bg-surface border-2 border-accent rounded-lg p-5 flex flex-col relative">
            <div className="inline-flex w-fit items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-accent-light text-accent rounded-full mb-4">
              <Crown className="w-3.5 h-3.5" />
              Founding Member Deal
            </div>
            <h2 className="text-lg font-bold text-text-primary">Lifetime Pro</h2>
            <div className="mt-3 mb-1">
              <span className="text-3xl font-extrabold text-text-primary">&#8377;999</span>
              <span className="text-sm text-text-tertiary"> one-time</span>
            </div>
            <p className="text-sm text-text-secondary mb-4">Pay once, use forever</p>
            <div className="mb-5">
              <div className="flex items-center justify-between text-xs text-text-tertiary mb-1.5">
                <span>{foundingMemberRemaining} of {foundingMemberLimit} slots remaining</span>
                <span>{soldPercent}% sold</span>
              </div>
              <div className="grid grid-cols-10 gap-0.5">
                {Array.from({ length: 10 }).map((_, index) => (
                  <span
                    key={index}
                    className={`h-2 rounded-full ${index < soldSegments ? "bg-accent" : "bg-subtle"}`}
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>
            <ul className="space-y-2.5 mb-6 flex-1">
              {proFeatures.map((feature) => (
                <FeatureItem key={feature} feature={feature} />
              ))}
              <FeatureItem feature="Everything in Pro, forever, no renewal" />
            </ul>
            {isUserPro ? (
              <DisabledButton>Current Plan</DisabledButton>
            ) : (
              <UpgradeButton planType="lifetime" label="Claim Founding Member Slot" className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50" />
            )}
          </div>
        )}

        <div className="bg-surface border border-border-default rounded-lg p-5 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-bold text-text-primary">Pro</h2>
            <div className="inline-flex items-center rounded-lg border border-border-default bg-subtle p-1">
              <button
                onClick={() => setBillingCycle("monthly")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-fast ${billingCycle === "monthly" ? "bg-surface text-text-primary shadow-sm" : "text-text-secondary hover:text-text-primary"}`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle("yearly")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-fast ${billingCycle === "yearly" ? "bg-surface text-text-primary shadow-sm" : "text-text-secondary hover:text-text-primary"}`}
              >
                Yearly
              </button>
            </div>
          </div>
          {billingCycle === "yearly" && (
            <div className="inline-flex w-fit items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-success-light text-success rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Best Value - saves &#8377;189
            </div>
          )}
          <div className="mb-5">
            <span className="text-3xl font-extrabold text-text-primary">{selectedPlan.price}</span>
            <span className="text-sm text-text-tertiary"> {selectedPlan.suffix}</span>
          </div>
          <ul className="space-y-2.5 mb-6 flex-1">
            {proFeatures.map((feature) => (
              <FeatureItem key={feature} feature={feature} />
            ))}
          </ul>
          {isUserPro && userPlanType === selectedPlan.type ? (
            <DisabledButton>Current Plan</DisabledButton>
          ) : (
            <UpgradeButton planType={selectedPlan.type} label={selectedPlan.label} className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50" />
          )}
        </div>
      </div>
    </div>
  );
}
