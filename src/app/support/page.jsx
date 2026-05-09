import Link from "next/link";
import { LifeBuoy, Mail, MessageCircle } from "lucide-react";

export const metadata = {
  title: "Support",
  description: "Get help with Notexo. Submit support requests for password recovery, account issues, or general inquiries.",
  alternates: { canonical: "https://notexo.in/support" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Support — Notexo",
    description: "Get help with Notexo. Submit support requests.",
    url: "https://notexo.in/support",
    siteName: "Notexo",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Support — Notexo",
    description: "Get help with Notexo.",
    images: ["/og-image.png"],
  },
};

export default function SupportPage() {
  return (
    <div className="max-w-3xl mx-auto px-5 lg:px-8 py-12 md:py-16">
      <div className="text-center mb-12">
        <div className="w-14 h-14 rounded-2xl bg-accent-light flex items-center justify-center mx-auto mb-4">
          <LifeBuoy className="w-7 h-7 text-accent" />
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-text-primary mb-3">Support</h1>
        <p className="text-text-secondary max-w-lg mx-auto">Need help with Notexo? We&apos;re here to assist you. Choose the best way to reach us below.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 mb-12">
        <div className="p-6 bg-surface rounded-xl border border-border-default">
          <Mail className="w-6 h-6 text-accent mb-3" />
          <h2 className="text-base font-semibold text-text-primary mb-2">Password Recovery</h2>
          <p className="text-sm text-text-secondary leading-relaxed mb-4">Forgot the password on a public note you own? Use the &quot;Forgot password?&quot; link on the password gate when viewing the note. You&apos;ll need to prove ownership.</p>
        </div>
        <div className="p-6 bg-surface rounded-xl border border-border-default">
          <MessageCircle className="w-6 h-6 text-accent mb-3" />
          <h2 className="text-base font-semibold text-text-primary mb-2">General Inquiries</h2>
          <p className="text-sm text-text-secondary leading-relaxed mb-4">For account deletion requests, bug reports, feature requests, or any other questions, please use our feedback form.</p>
          <Link href="/feedback" className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast">Send Feedback</Link>
        </div>
      </div>

      <div className="bg-subtle rounded-xl p-6 text-center">
        <h2 className="text-lg font-bold text-text-primary mb-2">Frequently Asked Questions</h2>
        <p className="text-sm text-text-secondary mb-4">Many questions are answered on our About page, including how sharing works, privacy details, and more.</p>
        <Link href="/about" className="text-sm font-medium text-accent hover:text-accent-hover">Visit the About Page →</Link>
      </div>
    </div>
  );
}
