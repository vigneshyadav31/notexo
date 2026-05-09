import Link from "next/link";

export const metadata = {
  title: "Terms of Service",
  description: "Notexo's terms of service. Read our terms for using the free online notepad platform.",
  alternates: { canonical: "https://notexo.in/terms" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Terms of Service — Notexo",
    description: "Read our terms for using Notexo, the free online notepad.",
    url: "https://notexo.in/terms",
    siteName: "Notexo",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms of Service — Notexo",
    description: "Read our terms for using Notexo.",
    images: ["/og-image.png"],
  },
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-5 lg:px-8 py-12 md:py-16">
      <h1 className="text-3xl md:text-4xl font-extrabold text-text-primary mb-2">Terms of Service</h1>
      <p className="text-sm text-text-tertiary mb-10">Effective date: May 1, 2025 · Last updated: May 7, 2025</p>
      <div className="space-y-8 text-text-secondary leading-relaxed text-sm">
        <Sec t="1. Acceptance of Terms"><p>By accessing or using Notexo (notexo.in), you agree to be bound by these Terms of Service. If you do not agree, please do not use the service. Continued use of Notexo after changes to these terms constitutes acceptance of the updated terms.</p></Sec>
        <Sec t="2. Description of Service"><p>Notexo is a free, URL-first online notepad that allows users to create, edit, and share text documents. Public notes are accessible without an account. Registered users gain access to a private workspace with sharing controls, access permissions, and password protection.</p></Sec>
        <Sec t="3. Account Registration"><p>Account registration is optional and only required for private notes. When registering, you must provide a valid email address and create a username. You are responsible for maintaining the confidentiality of your password.</p></Sec>
        <Sec t="4. Acceptable Use"><p>You agree not to use Notexo to store, distribute, or share illegal content; harass, threaten, or defame others; send spam, phishing links, or malware; attempt unauthorized access to the service; or overload the service with automated requests. Notexo reserves the right to remove content and suspend accounts that violate this policy.</p></Sec>
        <Sec t="5. Content Ownership"><p>You retain full ownership of any content you create on Notexo. By using the service, you grant Notexo a limited license to store and serve your content solely for the purpose of providing the service. We do not claim ownership of your notes.</p></Sec>
        <Sec t="6. Note Expiry & Data Loss"><p>Notes with an expiry date are permanently and irrecoverably deleted when the TTL period ends. Notexo is not liable for any data loss resulting from note expiry, account deletion, or service interruptions. Users are responsible for backing up important content.</p></Sec>
        <Sec t="7. No Warranty"><p>Notexo is provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind, express or implied. We do not guarantee the service will be uninterrupted or error-free.</p></Sec>
        <Sec t="8. Limitation of Liability"><p>To the fullest extent permitted by law, Notexo and its creator shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the service.</p></Sec>
        <Sec t="9. Changes to Terms"><p>We may update these Terms at any time. Changes will be posted on this page with an updated effective date. Continued use constitutes acceptance.</p></Sec>
        <Sec t="10. Contact"><p>Questions? Visit the <Link href="/support" className="font-medium text-accent hover:text-accent-hover">Support page</Link>.</p></Sec>
      </div>
    </div>
  );
}

function Sec({ t, children }) {
  return <section><h2 className="text-lg font-bold text-text-primary mb-3">{t}</h2>{children}</section>;
}
