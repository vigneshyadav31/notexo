import Link from "next/link";
import { Check, X } from "lucide-react";

export const metadata = {
  title: "Pricing — Free Online Notepad",
  description: "Notexo is completely free. No hidden fees, no premium tiers, no credit card required. Create unlimited public notes instantly.",
  alternates: { canonical: "https://notexo.in/pricing" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Pricing — Notexo | Free Online Notepad",
    description: "Notexo is completely free. No hidden fees, no credit card required.",
    url: "https://notexo.in/pricing",
    siteName: "Notexo",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pricing — Notexo | Free Online Notepad",
    description: "Notexo is completely free. No hidden fees.",
    images: ["/og-image.png"],
  },
};

const freeFeatures = ["Unlimited public notes", "Rich text editor with slash commands", "Password protection", "Sharing & permissions", "PDF export", "Auto-expiry", "Community support"];
const proFeatures = ["Unlimited private notes", "No ads", "Priority support", "Advanced analytics", "Custom domains"];

const faqData = [
  { q: "Will Notexo always be free?", a: "Yes. The core features — unlimited public notes, the rich text editor, password protection, sharing, and PDF export — will always be free." },
  { q: "How is Notexo funded?", a: "Notexo is funded through tasteful, non-invasive ads on public pages and a future Pro tier for power users who want premium features." },
  { q: "What will Pro include?", a: "Pro will include unlimited private notes, no ads, priority support, advanced analytics, and custom domain support. It's currently in development." },
  { q: "Is there a usage limit?", a: "There is no limit on public notes. Private notes require a free account. Future Pro features may have higher limits." },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqData.map((f) => ({
    "@type": "Question", name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function PricingPage() {
  return (
    <div className="max-w-page mx-auto px-5 lg:px-8 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-extrabold text-text-primary mb-3">Simple, Transparent Pricing</h1>
        <p className="text-lg text-text-secondary">Notexo is free. That&apos;s it.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 max-w-3xl mx-auto mb-16">
        {/* Free */}
        <div className="relative bg-surface rounded-2xl border-2 border-accent p-6">
          <div className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-accent text-text-inverted rounded-full mb-4">Most Popular</div>
          <h3 className="text-xl font-bold text-text-primary mb-1">Free</h3>
          <div className="flex items-baseline gap-1 mb-6"><span className="text-4xl font-extrabold text-text-primary">$0</span><span className="text-text-tertiary text-sm">/ forever</span></div>
          <ul className="space-y-2.5 mb-6">
            {freeFeatures.map((f) => (<li key={f} className="flex items-center gap-2 text-sm text-text-secondary"><Check className="w-4 h-4 text-success flex-shrink-0" />{f}</li>))}
          </ul>
          <Link href="/" className="block text-center py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast">Get Started — Free</Link>
        </div>

        {/* Pro */}
        <div className="relative bg-surface rounded-2xl border border-border-default p-6 opacity-75">
          <div className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-subtle text-text-tertiary rounded-full mb-4">Coming Soon</div>
          <h3 className="text-xl font-bold text-text-primary mb-1">Pro</h3>
          <div className="flex items-baseline gap-1 mb-6"><span className="text-4xl font-extrabold text-text-tertiary">TBD</span><span className="text-text-tertiary text-sm">/ month</span></div>
          <ul className="space-y-2.5 mb-6">
            {proFeatures.map((f) => (<li key={f} className="flex items-center gap-2 text-sm text-text-tertiary"><Check className="w-4 h-4 text-text-tertiary flex-shrink-0" />{f}</li>))}
          </ul>
          <Link href="/feedback" className="block text-center py-2.5 text-sm font-semibold border border-border-default text-text-secondary rounded-lg hover:bg-hover transition-colors duration-fast">Join the Waitlist</Link>
        </div>
      </div>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-text-primary mb-6">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {faqData.map((faq) => (
            <div key={faq.q} className="bg-surface rounded-xl border border-border-default p-5">
              <h3 className="text-base font-semibold text-text-primary mb-2">{faq.q}</h3>
              <p className="text-sm text-text-secondary leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
