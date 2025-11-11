import FeedbackForm from "./FeedbackForm";
import styles from "./feedback.module.css";

export const metadata = {
  title: "Feedback — Notexo",
  description: "Share your thoughts, suggestions, or report issues with Notexo.",
  alternates: {
    canonical: "https://notexo.in/feedback/page",
  },
  openGraph: {
    title: "Feedback — Notexo",
    description: "Share your thoughts, suggestions, or report issues with Notexo.",
    url: "https://notexo.in/feedback/page",
    siteName: "Notexo",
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
