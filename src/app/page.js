import {
  Zap,
  Lock,
  Eye,
  Globe,
  FileText,
  Shield,
  Timer,
  Download,
  Code,
  GraduationCap,
  Users,
  PenTool,
  Github,
} from "lucide-react";
import HeroInput from "@/components/home/HeroInput";
import AdUnit from "@/components/ui/AdUnit";

export default function HomePage() {
  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-accent-light/30 via-page to-page" />
        <div className="relative max-w-page mx-auto px-5 lg:px-8 pt-20 pb-16 md:pt-28 md:pb-24">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 mb-6 text-xs font-medium text-accent bg-accent-light rounded-full border border-accent/10">
              <Zap className="w-3.5 h-3.5" />
              URL-first document platform
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-text-primary leading-tight mb-5">
              Your Free Online Notepad —{" "}
              <span className="bg-primary-btn text-text-inverted px-3 py-1 rounded-lg inline-block -rotate-1">
                Every URL is a Note
              </span>
            </h1>

            <p className="text-lg md:text-xl text-text-secondary leading-relaxed max-w-xl mx-auto mb-4">
              Create, edit, and share documents instantly. No account needed for
              public notes — just type a URL and start writing.
            </p>
            <p className="text-sm text-text-tertiary mb-10">
              Built for minimalists, creators, and teams who just want to write.
            </p>

            <HeroInput />
          </div>
        </div>
      </section>

      {/* Ad slot between hero and how-it-works */}
      <AdUnit
        slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME}
        className="max-w-page mx-auto px-5 lg:px-8 mb-8"
      />

      {/* How Notexo Works */}
      <section className="max-w-page mx-auto px-5 lg:px-8 pb-20">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-text-primary mb-3">
            How Notexo Works
          </h2>
          <p className="text-text-secondary max-w-lg mx-auto">
            Three steps. No signup, no friction — your note is ready in seconds.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto">
          <StepCard
            step="1"
            title="Type Any URL"
            description="Visit notexo.in/my-notes and a fresh note is created instantly. Pick any slug — it's your unique note address, no account needed."
          />
          <StepCard
            step="2"
            title="Write with the Full Editor"
            description="Use the rich text editor with headings, tables, code blocks, task lists, and more. Your work autosaves every 1.5 seconds."
          />
          <StepCard
            step="3"
            title="Share the URL"
            description="Send the URL to anyone. They can view or edit based on permissions you set — password protection and expiry included."
          />
        </div>
      </section>

      {/* Everything You Need to Write */}
      <section className="max-w-page mx-auto px-5 lg:px-8 pb-20">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-text-primary mb-3">
            Everything You Need to Write
          </h2>
          <p className="text-text-secondary max-w-lg mx-auto">
            A hybrid of Notion, Google Docs, and Pastebin — with zero friction.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 max-w-4xl mx-auto">
          <FeatureCard
            icon={Zap}
            title="Instant"
            description="No login, no friction, just type a URL and start writing. Notes save as you type with 1.5s debounced autosave."
          />
          <FeatureCard
            icon={FileText}
            title="Rich Editor"
            description="Bold, headings, tables, code blocks, task lists, slash commands, and a bubble menu — all in one unified editor."
          />
          <FeatureCard
            icon={Lock}
            title="Password Protection"
            description="Encrypt notes with bcrypt-hashed passwords. Only you decide who reads your content."
          />
          <FeatureCard
            icon={Globe}
            title="Sharing & Permissions"
            description="Create view-only or edit links. Share with specific users. Full per-user access control with expiry dates."
          />
          <FeatureCard
            icon={Download}
            title="PDF Export"
            description="Download any note as a beautifully styled PDF with server-side rendering. Perfect for sharing offline."
          />
          <FeatureCard
            icon={Timer}
            title="Auto-Expiry"
            description="Set an expiry date and notes delete themselves automatically. Visiting the URL after expiry starts a fresh note."
          />
        </div>
      </section>

      {/* Perfect For */}
      <section className="max-w-page mx-auto px-5 lg:px-8 pb-20">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-text-primary mb-3">
            Perfect For
          </h2>
          <p className="text-text-secondary max-w-lg mx-auto">
            Whether you code, study, manage a team, or write — Notexo adapts to
            your workflow.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 max-w-3xl mx-auto">
          <UseCaseCard
            icon={Code}
            title="Developers"
            description="Paste code snippets, share configs, create quick API references. Syntax highlighting and monospace font support included."
          />
          <UseCaseCard
            icon={GraduationCap}
            title="Students"
            description="Take lecture notes, create shared study guides, and draft assignments. Access from any device with just a URL."
          />
          <UseCaseCard
            icon={Users}
            title="Teams"
            description="Meeting notes, shared documents, onboarding guides. Collaborate with view or edit permissions per user."
          />
          <UseCaseCard
            icon={PenTool}
            title="Writers"
            description="Draft blog posts, brainstorm ideas, outline stories. Distraction-free writing with auto-save so you never lose work."
          />
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-page mx-auto px-5 lg:px-8 pb-24">
        <div className="bg-gradient-to-r from-accent-light/50 to-accent-light/20 rounded-2xl border border-accent/10 p-8 md:p-12 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-text-primary mb-3">
            Start Writing in Seconds
          </h2>
          <p className="text-text-secondary mb-6 max-w-md mx-auto">
            No account required. Type any URL, start writing, and share. It really is that simple.
          </p>
          <a
            href="#slug-input"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
          >
            Open a Note
            <Zap className="w-4 h-4" />
          </a>
          <p className="mt-6 text-sm text-text-tertiary">
            Built by{" "}
            <a
              href="https://github.com/vigneshyadav31"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-text-secondary hover:text-text-primary transition-colors duration-fast"
            >
              <Github className="w-3.5 h-3.5" />
              Vignesh Yadav
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}

function StepCard({ step, title, description }) {
  return (
    <div className="relative p-6 bg-surface rounded-xl border border-border-default">
      <div className="w-8 h-8 rounded-full bg-primary-btn text-text-inverted flex items-center justify-center text-sm font-bold mb-4">
        {step}
      </div>
      <h3 className="text-base font-semibold text-text-primary mb-2">{title}</h3>
      <p className="text-sm text-text-secondary leading-relaxed">{description}</p>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }) {
  return (
    <div className="group p-6 bg-surface rounded-xl border border-border-default hover:border-accent/20 hover:shadow-md transition-all duration-normal">
      <div className="w-10 h-10 rounded-lg bg-accent-light flex items-center justify-center mb-4 group-hover:scale-105 transition-transform duration-fast">
        <Icon className="w-5 h-5 text-accent" />
      </div>
      <h3 className="text-base font-semibold text-text-primary mb-2">{title}</h3>
      <p className="text-sm text-text-secondary leading-relaxed">{description}</p>
    </div>
  );
}

function UseCaseCard({ icon: Icon, title, description }) {
  return (
    <div className="flex gap-4 p-5 bg-surface rounded-xl border border-border-default hover:border-accent/20 hover:shadow-md transition-all duration-normal">
      <div className="w-10 h-10 rounded-lg bg-accent-light flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-accent" />
      </div>
      <div>
        <h3 className="text-base font-semibold text-text-primary mb-1">{title}</h3>
        <p className="text-sm text-text-secondary leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
