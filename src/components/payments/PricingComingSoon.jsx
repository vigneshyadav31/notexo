import Link from "next/link";
import { Crown, Check, Sparkles } from "lucide-react";

const FREE_FEATURES = [
  "Unlimited public notes",
  "Rich text editor with slash commands",
  "Password protection & auto-expiry",
  "Sharing with view/edit permissions",
];

const PRO_FEATURES = [
  "Unlimited private notes",
  "Unlimited share links",
  "PDF export",
  "Priority support",
  "No ads",
];

/**
 * Shown while payments are disabled. Intentionally reveals NO pricing — just
 * what Free includes today and what Pro will add, with a waitlist CTA.
 */
export default function PricingComingSoon() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="grid gap-5 md:grid-cols-2">
        {/* Free (available now) */}
        <div className="bg-surface border border-border-default rounded-lg p-6 flex flex-col">
          <h2 className="text-lg font-bold text-text-primary">Free</h2>
          <p className="text-sm text-text-secondary mt-1 mb-5">
            Everything you need to write and share, right now.
          </p>
          <ul className="space-y-2.5 mb-6 flex-1">
            {FREE_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-success flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/"
            className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
          >
            Start Writing
          </Link>
        </div>

        {/* Pro (coming soon) */}
        <div className="bg-surface border-2 border-accent rounded-lg p-6 flex flex-col relative">
          <div className="inline-flex w-fit items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-accent-light text-accent rounded-full mb-4">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Coming soon
          </div>
          <div className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-accent" aria-hidden="true" />
            <h2 className="text-lg font-bold text-text-primary">Pro</h2>
          </div>
          <p className="text-sm text-text-secondary mt-1 mb-5">
            More power for heavy users. Launching soon.
          </p>
          <ul className="space-y-2.5 mb-6 flex-1">
            {PRO_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/feedback"
            className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold border border-border-default text-text-secondary rounded-lg hover:bg-hover transition-colors duration-fast"
          >
            Request early access
          </Link>
        </div>
      </div>

      <p className="text-center text-xs text-text-tertiary mt-8">
        Notexo runs on free infrastructure tiers. Pro will help keep it sustainable — pricing will
        be announced at launch.
      </p>
    </div>
  );
}
