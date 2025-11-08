import Link from "next/link";
import styles from "./styles.module.css";

export default function HomePage() {
  const slug = Math.random().toString(36).substring(2, 10);

  return (
    <main className={styles.container}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <h1 className={styles.tag}>Online Notepad – Free, Private, and No Login</h1>
        <h2 className={styles.title}>NoteXO</h2>
        <p className={styles.subtitle}>
          Minimal. Fast. Private. Just open a page and start writing — everything saves automatically.
        </p>
        <p className={styles.tagline}>
          Built for minimalists, coders, and creators who just want to write
        </p>
        <Link href={`/${slug}`} className={styles.cta}>
          Start Writing →
        </Link>
      </section>

      {/* Features Section */}
      <section className={styles.features}>
        <div className={styles.feature}>
          <h3>⚡ Instant</h3>
          <p>Your notes save as you type. No buttons, no friction.</p>
        </div>
        <div className={styles.feature}>
          <h3>🔒 Private</h3>
          <p>Protect your notes with passwords. You control access.</p>
        </div>
        <div className={styles.feature}>
          <h3>🧘 Simple</h3>
          <p>No signups. Just a clean space to think, write and share.</p>
        </div>
        <div className={styles.feature}>
          <h3>💡 Free</h3>
          <p>No hidden paywalls or premium tiers. NoteXO is 100% free</p>
        </div>
        <div className={styles.feature}>
          <h3>🌍 Sync</h3>
          <p>Your notes sync across devices, so you can write from anywhere.</p>
        </div>
      </section>

      <footer className={styles.footer}>
        <p>© {new Date().getFullYear()} NoteXO</p>
      </footer>
    </main>
  );
}
