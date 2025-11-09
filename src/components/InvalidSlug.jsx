
import Link from "next/link";
import styles from "../app/error.module.css";

export default function InvalidSlug() {
  return (
    <div className={styles.errorContainer}>
      <h1 className={styles.errorTitle}>Invalid Slug</h1>
      <p className={styles.errorMessage}>
        Slug can only contain letters (A-Z, a-z) and numbers (0-9). Please try again.
      </p>
      <Link href="/" className={styles.cta}>
        Go Back Home
      </Link>
    </div>
  );
}
