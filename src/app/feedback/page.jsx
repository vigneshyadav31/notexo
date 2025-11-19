import FeedbackForm from "./FeedbackForm";
import styles from "./feedback.module.css";

export const metadata = {
  title: "Feedback — Notexo",
  description: "Share your thoughts, suggestions, or report issues with Notexo.",
  alternates: {
    canonical: "https://notexo.in/feedback",
  },
  openGraph: {
    title: "Feedback — Notexo",
    description: "Share your thoughts, suggestions, or report issues with Notexo.",
    url: "https://notexo.in/feedback",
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
    title: "Feedback — Notexo",
    description: "Share your thoughts, suggestions, or report issues with Notexo.",
  },
};


const FeedbackPage = () => {
  return (
    <div className={styles.container}>
      <header className={styles.hero}>
        <h1 className={styles.title}>Feedback</h1>
        <p className={styles.subtitle}>
          We'd love to hear your thoughts, suggestions, or any issues you've
          encountered.
        </p>
      </header>

      <FeedbackForm />
    </div>
  );
};

export default FeedbackPage;
