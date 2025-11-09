import styles from "./styles.module.css";
import { FaBolt, FaLock, FaEye, FaSpa, FaLightbulb, FaGlobe } from "react-icons/fa";
import SlugInput from "@/components/SlugInput"; 

export default function HomePage() {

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
        <SlugInput />
      </section>

      {/* Features Section */}
      <section className={styles.features}>
        <div className={styles.feature}>
          <h3><FaBolt className={styles.icon} /> Instant</h3>
          <p>Your notes save as you type. No buttons, no friction.</p>
        </div>
        <div className={styles.feature}>
          <h3><FaLock className={styles.icon} /> Private</h3>
          <p>Protect your notes with passwords. You control access.</p>
        </div>
        <div className={styles.feature}>
          <h3><FaEye className={styles.icon} /> Read Only Mode</h3>
          <p>Share notes publicly while keeping edit control.</p>
        </div>
        <div className={styles.feature}>
          <h3><FaSpa className={styles.icon} /> Simple</h3>
          <p>No signups. Just a clean space to think, write and share.</p>
        </div>
        <div className={styles.feature}>
          <h3><FaLightbulb className={styles.icon} /> Free</h3>
          <p>No hidden paywalls or premium tiers. NoteXO is 100% free.</p>
        </div>
        <div className={styles.feature}>
          <h3><FaGlobe className={styles.icon} /> Sync</h3>
          <p>Your notes sync across devices, so you can write from anywhere.</p>
        </div>
      </section>
    </main>
  );
}
