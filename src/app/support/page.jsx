import SupportForm from "./SupportForm";
import styles from "./support.module.css";

export const metadata = {
  title: "Support — Notexo",
  description:
    "Need help with your Notexo notepad? Submit a recovery request for password-protected notes or get assistance with privacy and access issues.",
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://notexo.in/support",
  },
  openGraph: {
    title: "Support — Notexo",
    description:
      "Need help with your Notexo notepad? Submit a recovery request for password-protected notes or get assistance with privacy and access issues.",
    url: "https://notexo.in/support",
    siteName: "NoteXO",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "NoteXO Online Notepad Preview",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Support — Notexo",
    description:
      "Need help with your Notexo notepad? Submit a recovery request for password-protected notes or get assistance with privacy and access issues.",
  },
};


const SupportPage = () => {
  return (
    <main className={styles.container}>
      <section aria-labelledby="support-title" className={styles.hero}>
        <h1 id="support-title" className={styles.title}>
          Support
        </h1>
        <p className={styles.subtitle}>
          Need help recovering a password-protected note? Submit a recovery request below.
        </p>
      </section>

      <section aria-labelledby="important-info" className={styles.infoBox}>
        <h2 id="important-info" className={styles.infoHeading}>
          Important Information
        </h2>
        <ul className={styles.list}>
          <li>Recovery requests are manually verified by our team</li>
          <li>You must provide proof that you created the note</li>
          <li>Processing time: 1-7 business days</li>
          <li>
            <strong>Recovery is not guaranteed</strong> — privacy is our priority
          </li>
        </ul>
      </section>

      <SupportForm />
    </main>
  );
};

export default SupportPage;
