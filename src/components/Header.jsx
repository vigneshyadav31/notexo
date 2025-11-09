import Link from "next/link";
import { FiLock } from "react-icons/fi";

export default function Header() {
  return (
    <header
      style={{
        background: "rgba(26,26,26,0.8)",
        backdropFilter: "blur(8px)",
        borderBottom: "1px solid #222",
        position: "sticky",
        top: 0,
        zIndex: 50,
      }}
    >
      <div
        style={{
          maxWidth: "var(--max-width)",
          margin: "0 auto",
          padding: "16px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold"
          style={{
            color: "var(--text)",
            textDecoration: "none",
          }}
        >
          <FiLock size={22} color="var(--accent)" />
          <span>Notexo</span>
        </Link>

        {/* Nav (pure CSS responsive, no JS) */}
        <input type="checkbox" id="menu-toggle" hidden />
        <label htmlFor="menu-toggle" className="menu-btn">
          <span></span>
          <span></span>
          <span></span>
        </label>

        <nav className="nav-links">
          <Link href="/about/page">About</Link>
          <Link href="/privacy-protection/page">Privacy</Link>
          <Link href="/support/page">Support</Link>
          <Link href="/feedback/page">Feedback</Link>
        </nav>
      </div>
    </header>
  );
}
