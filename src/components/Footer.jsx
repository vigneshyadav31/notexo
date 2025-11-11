import Link from "next/link";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      style={{
        borderTop: "1px solid #222",
        background: "rgba(26, 26, 26, 0.3)",
        marginTop: "auto",
      }}
    >
      <div
        style={{
          maxWidth: "var(--max-width)",
          margin: "0 auto",
          padding: "40px 20px",
        }}
      >
        <div
          style={{
            display: "grid",
            gap: "40px",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          }}
        >
          {/* Brand */}
          <div>
            <h3 style={{ fontWeight: 700, color: "var(--text)", marginBottom: "12px" }}>
              Notexo
            </h3>
            <p
              style={{
                fontSize: "0.9rem",
                color: "var(--muted)",
                lineHeight: 1.6,
              }}
            >
              URL based, privacy-first online notepad.  
              Create and revisit notes anywhere — your notes, your control.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4
              style={{
                fontWeight: 600,
                color: "var(--text)",
                marginBottom: "12px",
              }}
            >
              Quick Links
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <FooterLink href="/about/page">About</FooterLink>
              <FooterLink href="/privacy-protection/page">Privacy &amp; Protection</FooterLink>
            </div>
          </div>

          {/* Help */}
          <div>
            <h4
              style={{
                fontWeight: 600,
                color: "var(--text)",
                marginBottom: "12px",
              }}
            >
              Help
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <FooterLink href="/support/page">Support</FooterLink>
              <FooterLink href="/feedback/page">Feedback</FooterLink>
            </div>
          </div>
        </div>

        {/* Bottom Line */}
        <div
          style={{
            borderTop: "1px solid #222",
            marginTop: "40px",
            paddingTop: "24px",
            textAlign: "center",
            fontSize: "0.85rem",
            color: "var(--muted)",
            opacity: 0.8,
          }}
        >
          © {year} Notexo. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

function FooterLink({ href, children }) {
  return (
    <Link
      href={href}
      style={{
        color: "var(--muted)",
        fontSize: "0.9rem",
        textDecoration: "none",
        transition: "color 0.2s ease",
      }}
      className="hover:text-[var(--text)]"
    >
      {children}
    </Link>
  );
}
