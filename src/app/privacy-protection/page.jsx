import { Shield, Lock, Users, Eye, Timer, Key } from "lucide-react";

export const metadata = {
  title: "How Notexo Protects Your Notes — Security Guide",
  description: "A detailed guide on how Notexo secures your notes with bcrypt password hashing, namespace isolation, share link controls, and granular access permissions.",
  alternates: { canonical: "https://notexo.in/privacy-protection" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "How Notexo Protects Your Notes — Security Guide",
    description: "Learn how Notexo secures your notes with encryption, access controls, and privacy-first design.",
    url: "https://notexo.in/privacy-protection",
    siteName: "Notexo",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "How Notexo Protects Your Notes — Security Guide",
    description: "Learn how Notexo secures your notes.",
    images: ["/og-image.png"],
  },
};

export default function PrivacyProtectionPage() {
  return (
    <div className="max-w-3xl mx-auto px-5 lg:px-8 py-12 md:py-16">
      <h1 className="text-3xl md:text-4xl font-extrabold text-text-primary mb-4">How Notexo Protects Your Notes</h1>
      <p className="text-lg text-text-secondary leading-relaxed mb-12">A comprehensive guide to the security measures built into Notexo to keep your notes safe, private, and under your control.</p>

      <div className="grid gap-6 sm:grid-cols-2 mb-12">
        <Card icon={Lock} title="Bcrypt Password Hashing" text="Note passwords are hashed with bcrypt (salt factor 10) before storage. Even database administrators cannot read your passwords. Each note password is independently hashed." />
        <Card icon={Key} title="Namespace Isolation" text="Private notes live in the @username namespace, completely isolated from public notes. Only the owner and explicitly shared users can access private content." />
        <Card icon={Users} title="Granular Access Control" text="Share notes with specific users at view or edit permission levels. Set expiry dates on shared access. Revoke access instantly from your dashboard." />
        <Card icon={Eye} title="Share Link Controls" text="Create anonymous share links with view-only or edit permissions. Each link has a unique token. Links can be revoked instantly, and expired links are automatically hard-deleted." />
        <Card icon={Timer} title="TTL Auto-Deletion" text="Notes with expiry dates are permanently deleted by MongoDB's TTL index. No soft-delete, no recovery — the data is irrecoverably removed from the database." />
        <Card icon={Shield} title="Rate Limiting" text="All sensitive endpoints (login, registration, support, feedback) are rate-limited per IP or email to prevent brute-force attacks and spam." />
      </div>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-text-primary mb-4">Session Security</h2>
        <p className="text-sm text-text-secondary leading-relaxed">Notexo uses NextAuth.js with secure HTTP-only cookies for session management. Sessions are server-validated on every request. Google OAuth tokens are never stored client-side. CSRF protection is built into the authentication framework.</p>
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-text-primary mb-4">Data at Rest</h2>
        <p className="text-sm text-text-secondary leading-relaxed">All data is stored in MongoDB Atlas with encryption at rest enabled by default. Database connections use TLS encryption. Connection strings and API keys are stored in environment variables, never committed to source control.</p>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-text-primary mb-4">Reporting Vulnerabilities</h2>
        <p className="text-sm text-text-secondary leading-relaxed">If you discover a security vulnerability in Notexo, please report it responsibly via the <a href="/support" className="font-medium text-accent hover:text-accent-hover">Support page</a>. We take all reports seriously and will respond promptly.</p>
      </section>
    </div>
  );
}

function Card({ icon: Icon, title, text }) {
  return (
    <div className="p-5 bg-surface rounded-xl border border-border-default">
      <div className="w-9 h-9 rounded-lg bg-accent-light flex items-center justify-center mb-3"><Icon className="w-4.5 h-4.5 text-accent" /></div>
      <h3 className="text-sm font-semibold text-text-primary mb-1">{title}</h3>
      <p className="text-sm text-text-secondary leading-relaxed">{text}</p>
    </div>
  );
}
