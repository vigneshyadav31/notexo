import Link from "next/link";
import { FileText, Github } from "lucide-react";
import { GITHUB_PROFILE_URL } from "@/lib/constants";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border-default bg-surface/50">
      <div className="max-w-page mx-auto px-5 py-10 lg:px-8">
        <div className="grid gap-8 grid-cols-2 lg:grid-cols-5">
          {/* Brand — full width on small, 1 col on large */}
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-md bg-primary-btn flex items-center justify-center">
                <FileText className="w-3.5 h-3.5 text-text-inverted" />
              </div>
              <span className="text-lg font-bold text-text-primary">
                Notexo
              </span>
            </Link>
            <p className="text-sm text-text-secondary leading-relaxed max-w-xs">
              URL-first document platform. Create and share notes instantly — no
              account required for public notes.
            </p>
          </div>

          {/* Product */}
          <div>
            <h2 className="text-sm font-semibold text-text-primary mb-3">
              Product
            </h2>
            <div className="flex flex-col gap-2">
              <FooterLink href="/">Home</FooterLink>
              <FooterLink href="/about">About</FooterLink>
              <FooterLink href="/changelog">Changelog</FooterLink>
              <FooterLink href="/pricing">Pricing</FooterLink>
            </div>
          </div>

          {/* Legal & Trust */}
          <div>
            <h2 className="text-sm font-semibold text-text-primary mb-3">
              Legal &amp; Trust
            </h2>
            <div className="flex flex-col gap-2">
              <FooterLink href="/privacy">Privacy Policy</FooterLink>
              <FooterLink href="/terms">Terms of Service</FooterLink>
              <FooterLink href="/privacy-protection">Security Guide</FooterLink>
            </div>
          </div>

          {/* Help */}
          <div>
            <h2 className="text-sm font-semibold text-text-primary mb-3">
              Help
            </h2>
            <div className="flex flex-col gap-2">
              <FooterLink href="/support">Support</FooterLink>
              <FooterLink href="/feedback">Feedback</FooterLink>
            </div>
          </div>

          {/* Developer */}
          <div>
            <h2 className="text-sm font-semibold text-text-primary mb-3">
              Developer
            </h2>
            <div className="flex flex-col gap-2">
              <a
                href={GITHUB_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors duration-fast"
              >
                <Github className="w-4 h-4" />
                GitHub Profile
              </a>
              <p className="text-xs text-text-tertiary mt-1">
                Built by @vigneshyadav31
              </p>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-8 pt-6 border-t border-border-default flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-text-tertiary">
            © {year} Notexo. All rights reserved.
          </p>
          <p className="text-xs text-text-tertiary italic">
            Every URL is a note.
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({ href, children }) {
  return (
    <Link
      href={href}
      className="text-sm text-text-secondary hover:text-text-primary transition-colors duration-fast"
    >
      {children}
    </Link>
  );
}
