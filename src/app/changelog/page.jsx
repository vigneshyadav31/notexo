export const metadata = {
  title: "Changelog",
  description: "See what's new in Notexo. Full changelog of features, improvements, and bug fixes.",
  alternates: { canonical: "https://notexo.in/changelog" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Changelog — Notexo",
    description: "See what's new in Notexo. Full changelog of features, improvements, and bug fixes.",
    url: "https://notexo.in/changelog",
    siteName: "Notexo",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Changelog — Notexo",
    description: "See what's new in Notexo.",
    images: ["/og-image.png"],
  },
};

const v2Features = [
  { type: "new", text: "Unified rich text editor — all Tiptap extensions in one editor" },
  { type: "new", text: "Slash command menu — type / for all block types" },
  { type: "new", text: "PDF page view — Google Docs-style A4 page layout with toggle" },
  { type: "new", text: "Text color, highlight color, font family toolbar controls" },
  { type: "new", text: "Task lists with clickable checkboxes" },
  { type: "new", text: "Table support with resizable columns" },
  { type: "new", text: "Anonymous share links with view/edit permission management" },
  { type: "new", text: "Per-user access control with expiry and permission toggling" },
  { type: "new", text: "Access request flow for private notes" },
  { type: "new", text: "PDF export via server-side Puppeteer" },
  { type: "new", text: "Feedback form and support request system" },
  { type: "new", text: "Mobile-responsive dashboard with card layout" },
  { type: "new", text: "Copy note content to clipboard" },
  { type: "fix", text: "Custom tooltip system replacing all browser default tooltips" },
  { type: "fix", text: "Modal portal system — zero DOM errors inside Tiptap editor" },
  { type: "fix", text: "Expired note handling — fresh note opens instead of dead-end message" },
];

const v1Features = [
  { type: "new", text: "URL-first public notepad — no login required" },
  { type: "new", text: "Password protection for notes" },
  { type: "new", text: "Read-only mode" },
  { type: "new", text: "Basic rich text editor" },
];

const badges = {
  new: { label: "✨ New", cls: "bg-accent-light text-accent" },
  fix: { label: "🔧 Improvement", cls: "bg-subtle text-text-secondary" },
  bug: { label: "🐛 Bug Fix", cls: "bg-error-light text-error" },
};

export default function ChangelogPage() {
  return (
    <div className="max-w-3xl mx-auto px-5 lg:px-8 py-12 md:py-16">
      <h1 className="text-3xl md:text-4xl font-extrabold text-text-primary mb-4">What&apos;s New in Notexo</h1>
      <p className="text-text-secondary mb-12">A full changelog of every feature, improvement, and bug fix shipped across all versions.</p>

      <Version version="2.0" date="May 2026" items={v2Features} />
      <Version version="1.0" date="Nov 2025" items={v1Features} />
    </div>
  );
}

function Version({ version, date, items }) {
  return (
    <section className="mb-12">
      <div className="flex items-center gap-3 mb-5">
        <span className="text-xl font-bold text-text-primary">v{version}</span>
        <span className="text-sm text-text-tertiary">— {date}</span>
      </div>
      <div className="space-y-2">
        {items.map((item, i) => {
          const b = badges[item.type];
          return (
            <div key={i} className="flex items-start gap-3 p-3 rounded-lg hover:bg-subtle transition-colors duration-fast">
              <span className={`text-xs font-medium px-2 py-0.5 rounded whitespace-nowrap ${b.cls}`}>{b.label}</span>
              <p className="text-sm text-text-secondary leading-relaxed">{item.text}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
