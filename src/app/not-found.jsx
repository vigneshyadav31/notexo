import Link from "next/link";
import styles from "./error.module.css";

export default function NotFoundPage() {
  return (
    <div className={styles.errorContainer}>
      <h1 className={styles.errorTitle}>404 – Page Not Found</h1>
      <p className={styles.errorMessage}>
        Oops! The note you are looking for does not exist or has been deleted.
      </p>
      <Link href="/" className={styles.cta}>
        Go Back Home
      </Link>
    </div>
  );
}
