import Link from "next/link";
import {
  FileText,
  Lock,
  Share2,
  Download,
  Timer,
  Edit3,
  Github,
} from "lucide-react";

export const metadata = {
  title: "About Notexo — URL-First Online Notepad",
  description:
    "Learn about Notexo — the free, privacy-first online notepad where every URL is a note. No login, no signup. Built for minimalists, creators, and teams.",
  alternates: { canonical: "https://notexo.in/about" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "About Notexo — URL-First Online Notepad",
    description:
      "Learn about Notexo — the free, privacy-first online notepad where every URL is a note. No login, no signup.",
    url: "https://notexo.in/about",
    siteName: "Notexo",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Notexo" }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Notexo — URL-First Online Notepad",
    description:
      "Learn about Notexo — the free, privacy-first online notepad where every URL is a note.",
    images: ["/og-image.png"],
  },
};

const faqData = [
  {
    q: "Is Notexo free?",
    a: "Yes, Notexo is completely free to use. There are no hidden fees, no premium-only features for public notes, and no credit card required. Create unlimited public notes instantly.",
  },
  {
    q: "Do I need an account?",
    a: "No. Public notes require no account at all — just visit any URL like notexo.in/my-note and start writing. An account is only needed if you want a private workspace with access controls.",
  },
  {
    q: "How do I share a note?",
    a: "Simply share the URL. For more control, create share links with view-only or edit permissions, set expiry dates, or share with specific registered users from your note settings.",
  },
  {
    q: "Is my note private?",
    a: "Public notes (notexo.in/slug) are accessible to anyone with the URL. For true privacy, create an account and use the private namespace (@username/slug), where you control who can view or edit via permissions.",
  },
  {
    q: "What happens when a note expires?",
    a: "When a note reaches its expiry date, the content is permanently deleted via TTL (time-to-live) auto-deletion. If someone visits the same URL after expiry, a fresh empty note is created.",
  },
  {
    q: "Can multiple people edit the same note?",
    a: "Yes. Public notes use a last-write-wins model — anyone with the URL can edit. Private notes support granular permission control: you can grant view or edit access to specific users.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqData.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function AboutPage() {
  return (
    <div className="max-w-page mx-auto px-5 lg:px-8 py-12 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* H1 */}
      <h1 className="text-3xl md:text-4xl font-extrabold text-text-primary mb-4">
        About Notexo
      </h1>
      <p className="text-lg text-text-secondary leading-relaxed max-w-2xl mb-12">
        Notexo is a free, privacy-first online notepad where every URL is a
        note. No login, no signup, no friction — built for people who just want
        to write.
      </p>

      {/* Mission */}
      <section className="mb-14">
        <h2 className="text-2xl font-bold text-text-primary mb-4">Our Mission</h2>
        <div className="prose prose-sm max-w-none text-text-secondary leading-relaxed space-y-3">
          <p>
            We believe writing should be instant. No onboarding flows, no
            pricing pages, no account walls. Just type a URL like{" "}
            <code className="px-1.5 py-0.5 bg-subtle rounded text-accent text-sm">
              notexo.in/my-notes
            </code>{" "}
            and start writing immediately.
          </p>
          <p>
            Notexo was built with a URL-first, privacy-first, and zero-friction
            philosophy. Your data stays yours — we don&apos;t track you, we
            don&apos;t sell your data, and we don&apos;t serve invasive ads. Notes
            auto-delete when they expire, and passwords are hashed with bcrypt.
          </p>
          <p>
            Built by{" "}
            <a
              href="https://github.com/vigneshyadav31"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent hover:text-accent-hover"
            >
              Vignesh Yadav
            </a>
            , a developer passionate about building tools that get out of your way.
          </p>
        </div>
      </section>

      {/* How It Works */}
      <section className="mb-14">
        <h2 className="text-2xl font-bold text-text-primary mb-6">How It Works</h2>
        <div className="grid gap-5 md:grid-cols-3">
          <StepCard
            step="1"
            title="Type Any URL"
            text="Visit notexo.in/meeting-notes and a fresh note is created instantly. No account, no setup."
          />
          <StepCard
            step="2"
            title="Write & Edit"
            text="Use the full rich text editor with headings, tables, code blocks, and more. Everything autosaves every 1.5 seconds."
          />
          <StepCard
            step="3"
            title="Share with Anyone"
            text="Share the URL directly, or create permission-controlled share links with view/edit access and optional expiry."
          />
        </div>
      </section>

      {/* Features */}
      <section className="mb-14">
        <h2 className="text-2xl font-bold text-text-primary mb-6">Features</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FeatCard icon={Edit3} title="Rich Text Editor" text="A unified block editor with toolbar, slash commands, bubble menu, tables, task lists, code blocks, and more." />
          <FeatCard icon={Lock} title="Password Protection" text="Lock any note with a password. Passwords are hashed with bcrypt — even we can't read them." />
          <FeatCard icon={Share2} title="Sharing & Permissions" text="Create anonymous share links, share with specific users, set view or edit permissions, and add expiry dates." />
          <FeatCard icon={Download} title="PDF Export" text="Download any note as a beautifully styled PDF generated server-side with Puppeteer." />
          <FeatCard icon={Timer} title="Auto-Expiry" text="Set a TTL and notes auto-delete permanently. Visiting the URL after expiry starts a fresh note." />
          <FeatCard icon={FileText} title="No Login Required" text="Public notes work without any account. Create an account only if you want a private workspace." />
        </div>
      </section>

      {/* Built By */}
      <section className="mb-14">
        <h2 className="text-2xl font-bold text-text-primary mb-4">Built By</h2>
        <div className="bg-surface rounded-xl border border-border-default p-6">
          <p className="text-text-secondary leading-relaxed mb-4">
            Notexo is built and maintained by{" "}
            <strong className="text-text-primary">Vignesh Yadav</strong>, a
            full-stack developer.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://github.com/vigneshyadav31"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-subtle border border-border-default rounded-lg hover:bg-hover transition-colors duration-fast text-text-primary"
            >
              <Github className="w-4 h-4" />
              GitHub Profile
            </a>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="mb-14">
        <h2 className="text-2xl font-bold text-text-primary mb-4">Use Cases</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <UseCase title="Developers" text="Paste code snippets, share API configs, create quick documentation. Syntax-highlighted code blocks and monospace font support included." />
          <UseCase title="Students" text="Take lecture notes, create shared study guides, draft assignments. Access your notes from any device with just a URL." />
          <UseCase title="Teams" text="Meeting notes, shared documents, onboarding guides. Collaborate with granular view or edit permissions per team member." />
          <UseCase title="Writers" text="Draft blog posts, brainstorm ideas, outline stories. Distraction-free writing with auto-save means you never lose work." />
        </div>
      </section>

      {/* FAQ */}
      <section>
        <h2 className="text-2xl font-bold text-text-primary mb-6">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {faqData.map((faq) => (
            <div
              key={faq.q}
              className="bg-surface rounded-xl border border-border-default p-5"
            >
              <h3 className="text-base font-semibold text-text-primary mb-2">
                {faq.q}
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function StepCard({ step, title, text }) {
  return (
    <div className="p-5 bg-surface rounded-xl border border-border-default">
      <div className="w-8 h-8 rounded-full bg-primary-btn text-text-inverted flex items-center justify-center text-sm font-bold mb-3">
        {step}
      </div>
      <h3 className="text-base font-semibold text-text-primary mb-1">{title}</h3>
      <p className="text-sm text-text-secondary leading-relaxed">{text}</p>
    </div>
  );
}

function FeatCard({ icon: Icon, title, text }) {
  return (
    <div className="p-5 bg-surface rounded-xl border border-border-default">
      <div className="w-9 h-9 rounded-lg bg-accent-light flex items-center justify-center mb-3">
        <Icon className="w-4.5 h-4.5 text-accent" />
      </div>
      <h3 className="text-sm font-semibold text-text-primary mb-1">{title}</h3>
      <p className="text-sm text-text-secondary leading-relaxed">{text}</p>
    </div>
  );
}

function UseCase({ title, text }) {
  return (
    <div className="p-5 bg-surface rounded-xl border border-border-default">
      <h3 className="text-base font-semibold text-text-primary mb-1">{title}</h3>
      <p className="text-sm text-text-secondary leading-relaxed">{text}</p>
    </div>
  );
}
