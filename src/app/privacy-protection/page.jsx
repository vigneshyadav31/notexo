import styles from "./page.module.css";
import Link from "next/link";

// Metadata for SEO
export const metadata = {
  title: "Privacy & Protection — Notexo",
  description:
    "Learn how Notexo protects your notes with strict privacy, encryption, and access control. Your data and passwords are never stored in plain text.",
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://notexo.in/privacy-protection",
  },
  openGraph: {
    title: "Privacy & Protection — Notexo",
    description:
      "Learn how Notexo protects your notes with strict privacy, encryption, and access control. Your data and passwords are never stored in plain text.",
    url: "https://notexo.in/privacy-protection",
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
    title: "Privacy & Protection — Notexo",
    description:
      "Learn how Notexo protects your notes with strict privacy, encryption, and access control. Your data and passwords are never stored in plain text.",
  },
};

const PrivacyProtection = () => {
  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <h1 className={styles.title}>Privacy & Protection</h1>
        <p className={styles.subtitle}>
          At Notexo, privacy is not an afterthought—it's our foundation. Here's exactly how we protect your notes and what you need to know.
        </p>
      </div>

      <div className={styles.section}>
        <h2 className={styles.h2}>Access Control Model</h2>
        <p className={styles.paragraph}>
          Notexo supports four protection modes for your notes:
        </p>

        <div style={{ overflowX: "auto", marginBottom: "32px" }}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Protected</th>
                <th className={styles.th}>Read-Only</th>
                <th className={styles.th}>Who Can View</th>
                <th className={styles.th}>Who Can Edit</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={styles.td}>No</td>
                <td className={styles.td}>No</td>
                <td className={styles.td}>Anyone with link</td>
                <td className={styles.td}>Anyone with link</td>
              </tr>
              <tr className={styles.trAlt}>
                <td className={styles.td}>No</td>
                <td className={styles.td}>Yes</td>
                <td className={styles.td}>Anyone with link</td>
                <td className={styles.td}>No one (locked)</td>
              </tr>
              <tr>
                <td className={styles.td}>Yes</td>
                <td className={styles.td}>Yes</td>
                <td className={styles.td}>Anyone with link</td>
                <td className={styles.td}>Password holders only</td>
              </tr>
              <tr className={styles.trAlt}>
                <td className={styles.td}>Yes</td>
                <td className={styles.td}>No</td>
                <td className={styles.td}>Password holders only</td>
                <td className={styles.td}>Password holders only</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 className={styles.h2}>Password Security</h2>
        <ul className={styles.list}>
          <li>Passwords are hashed using bcrypt with strong salts (never stored in plain text)</li>
          <li>We cannot see or recover your password</li>
          <li>Password is the sole proof of ownership—no email, no account recovery</li>
          <li>If you lose your password, the note is permanently inaccessible</li>
        </ul>

        <div className={styles.warningBox}>
          <h3 className={styles.warningHeading}>⚠️ Critical Warning</h3>
          <p style={{ color: "#e6e6e6", fontSize: "0.875rem" }}>
            <strong>If you forget your password, the note is not recoverable.</strong> Recovery requires submitting a Support request with proof of ownership, but success is not guaranteed. Use a password manager for important notes.
          </p>
        </div>

        <h2 className={styles.h2}>Data Collection</h2>
        <p className={styles.paragraph}>We collect minimal data:</p>
        <ul className={styles.list}>
          <li><strong>Note content:</strong> Stored encrypted in our database</li>
          <li><strong>Timestamps:</strong> Created and updated times for each note</li>
          <li><strong>Support requests:</strong> When you submit a recovery request, we store your description and optional email</li>
          <li><strong>No tracking cookies:</strong> We don't use analytics or advertising trackers</li>
          <li><strong>No user accounts:</strong> We don't store personal information, emails, or profiles</li>
        </ul>

        <h2 className={styles.h2}>Encryption</h2>
        <p className={styles.paragraph}>
          All data is encrypted in transit (HTTPS/TLS) and at rest. Note content is stored securely in our database with appropriate access controls. Only password holders can unlock protected notes.
        </p>

        <h2 className={styles.h2}>Lost Password Recovery</h2>
        <p className={styles.paragraph}>
          If you lose your password, you can submit a recovery request through our{" "}
          <Link href="/support" className={styles.link}>Support page</Link>. Recovery requires:
        </p>
        <ul className={styles.list}>
          <li>Detailed proof that you are the original note creator</li>
          <li>Manual verification by our team</li>
          <li>Processing time of 1-7 business days</li>
          <li><strong>No guarantee of success</strong>—privacy is our priority</li>
        </ul>

        <h2 className={styles.h2}>Note Unlocking</h2>
        <p className={styles.paragraph}>
          When you unlock a protected note, The note will be publicly accessible until you lock it again.
        </p>

        <h2 className={styles.h2}>Questions?</h2>
        <p className={styles.paragraph}>
          If you have concerns about privacy or security, please visit our{" "}
          <Link href="/support" className={styles.link}>Support page</Link> or send us <Link href="/feedback" className={styles.link}>Feedback</Link>.
        </p>
      </div>
    </div>
  );
};

export default PrivacyProtection;
