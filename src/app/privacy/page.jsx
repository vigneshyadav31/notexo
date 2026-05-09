import Link from "next/link";

export const metadata = {
  title: "Privacy Policy",
  description:
    "Notexo's privacy policy. Learn what data we collect, how we use it, and how we protect your privacy.",
  alternates: { canonical: "https://notexo.in/privacy" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Privacy Policy — Notexo",
    description: "Learn what data Notexo collects and how we protect your privacy.",
    url: "https://notexo.in/privacy",
    siteName: "Notexo",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy — Notexo",
    description: "Learn what data Notexo collects and how we protect your privacy.",
    images: ["/og-image.png"],
  },
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-5 lg:px-8 py-12 md:py-16">
      <h1 className="text-3xl md:text-4xl font-extrabold text-text-primary mb-2">
        Privacy Policy
      </h1>
      <p className="text-sm text-text-tertiary mb-10">
        Effective date: May 1, 2025 · Last updated: May 7, 2025
      </p>

      <div className="space-y-8 text-text-secondary leading-relaxed text-sm">
        <Section title="1. What We Collect">
          <p>When you use Notexo, we may collect the following information:</p>
          <ul className="list-disc pl-5 space-y-1 mt-2">
            <li>
              <strong className="text-text-primary">Email address</strong> — only if you
              register an account. Used for authentication and email verification (OTP).
            </li>
            <li>
              <strong className="text-text-primary">Username</strong> — chosen during
              registration. Used in your private note URLs (@username/slug).
            </li>
            <li>
              <strong className="text-text-primary">Note content</strong> — the text you
              write in notes. Stored in our database to provide the service.
            </li>
            <li>
              <strong className="text-text-primary">IP address</strong> — temporarily used
              for rate limiting on support and feedback forms. Not stored permanently.
            </li>
          </ul>
        </Section>

        <Section title="2. What We Do NOT Collect">
          <ul className="list-disc pl-5 space-y-1">
            <li>We do not use tracking cookies or analytics scripts.</li>
            <li>We do not sell, rent, or share your data with third parties.</li>
            <li>We do not serve targeted advertising or build user profiles.</li>
            <li>We do not read or access password-protected note content.</li>
          </ul>
        </Section>

        <Section title="3. How Data Is Stored">
          <p>
            All data is stored in <strong className="text-text-primary">MongoDB Atlas</strong>,
            a managed cloud database with encryption at rest. User passwords are hashed
            using <strong className="text-text-primary">bcrypt</strong> with a salt factor of
            10 — we never store plaintext passwords. Note passwords are also bcrypt-hashed.
          </p>
        </Section>

        <Section title="4. Note Expiry & Deletion">
          <p>
            Notes with an expiry date are permanently deleted via MongoDB&apos;s
            TTL (time-to-live) index. Once expired, the note document is
            irrecoverably removed from the database. Visiting the same URL after
            expiry creates a fresh, empty note.
          </p>
        </Section>

        <Section title="5. Third-Party Services">
          <p>Notexo uses the following third-party services:</p>
          <ul className="list-disc pl-5 space-y-1 mt-2">
            <li>
              <strong className="text-text-primary">NextAuth.js</strong> — authentication
              framework. Manages sessions via secure HTTP-only cookies.
            </li>
            <li>
              <strong className="text-text-primary">Google OAuth</strong> — optional
              sign-in provider. We receive only your name and email from Google.
            </li>
            <li>
              <strong className="text-text-primary">Resend</strong> — email delivery
              service. Used to send OTP verification and support notification emails.
            </li>
            <li>
              <strong className="text-text-primary">MongoDB Atlas</strong> — database
              hosting. Data is stored in cloud infrastructure with encryption at rest.
            </li>
          </ul>
        </Section>

        <Section title="6. Your Rights">
          <p>You have the right to:</p>
          <ul className="list-disc pl-5 space-y-1 mt-2">
            <li>Request deletion of your account and all associated data.</li>
            <li>Export your note content at any time (copy or PDF export).</li>
            <li>Change your password or remove password protection from notes.</li>
          </ul>
          <p className="mt-2">
            To request account deletion, visit the{" "}
            <Link href="/support" className="font-medium text-accent hover:text-accent-hover">
              Support page
            </Link>{" "}
            and submit a request.
          </p>
        </Section>

        <Section title="7. Contact">
          <p>
            If you have questions about this privacy policy, please reach out via
            the{" "}
            <Link href="/support" className="font-medium text-accent hover:text-accent-hover">
              Support page
            </Link>
            .
          </p>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section>
      <h2 className="text-lg font-bold text-text-primary mb-3">{title}</h2>
      {children}
    </section>
  );
}
