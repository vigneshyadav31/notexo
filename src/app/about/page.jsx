import styles from "./page.module.css";


export const metadata = {
  title: "About Notexo — Your Personal, Privacy-First Notepad",
  description:
    "Notexo lets you create instant, shareable notepads using simple URLs — like notexo.in/myname. Write, save, and access your notes from anywhere. Protect them with passwords or set them as read-only for complete control and privacy.",
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://notexo.in/about",
  },
  openGraph: {
    title: "About Notexo — Your Personal, Privacy-First Notepad",
    description:
      "Create and share secure notepads instantly at unique URLs like notexo.in/myname. Access notes anywhere, protect them with passwords, or make them read-only — your notes, your rules.",
    url: "https://notexo.in/about",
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
    title: "About Notexo — Your Personal, Privacy-First Notepad",
    description:
      "Create and share secure notepads instantly at unique URLs like notexo.in/myname. Access notes anywhere, protect them with passwords, or make them read-only — your notes, your rules.",
  },
};


export default function AboutPage() {
  return (
    <main className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>About Notexo</h1>

        <div className={styles.text}>
          <p>
            Notexo is a privacy-first online notepad designed for simplicity,
            security, and speed. In a world where data privacy is increasingly
            important, we believe note-taking should be straightforward without
            compromising your personal information.
          </p>

          <Section title="Our Mission">
            To provide a fast, secure, and completely private notepad that anyone
            can use instantly—without sign-ups, tracking, or unnecessary
            complexity. Your notes belong to you, and only you.
          </Section>

          <Section title="Core Features">
            <ul className={styles.list}>
              <li>
                <strong>Instant Access:</strong> No registration required—just
                create a note and start typing.
              </li>
              <li>
                <strong>Password Protection:</strong> Secure your sensitive notes
                with strong password encryption.
              </li>
              <li>
                <strong>Read-Only Sharing:</strong> Share notes publicly while
                maintaining edit control.
              </li>
              <li>
                <strong>Rich Text Editor:</strong> Format your notes with
                headings, lists, links, and code blocks.
              </li>
              <li>
                <strong>Autosave:</strong> Your work is automatically saved as
                you type.
              </li>
              <li>
                <strong>No Tracking:</strong> We don’t track you, sell your data,
                or use analytics cookies.
              </li>
            </ul>
          </Section>

          <Section title="Who We Are">
            Notexo is built by a developer passionate about privacy and user
            experience. We believe the best tools are the simplest ones—tools
            that respect your privacy and get out of your way.
          </Section>

          <Section title="How It Works">
            Each note is identified by a unique slug (URL path). When you visit a
            slug for the first time, a new note is created. You can optionally
            protect it with a password—this password becomes your proof of
            ownership. Without user accounts, the password is the only way to
            prove you control the note.
          </Section>

          <div className={styles.warningBox}>
            <h3 className={styles.warningHeading}>⚠️ Important</h3>
            <p className={styles.warningText}>
              If you forget your password, recovery is extremely difficult and
              not guaranteed. Always store important passwords in a secure
              password manager.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

function Section({ title, children }) {
  const isString = typeof children === "string";

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {isString ? (
        <p className={styles.sectionText}>{children}</p>
      ) : (
        <div className={styles.sectionText}>{children}</div>
      )}
    </section>
  );
}
