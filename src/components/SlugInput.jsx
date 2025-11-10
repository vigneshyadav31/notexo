"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import styles from "./slug.module.css";

export default function SlugInput() {
  const [slug, setSlug] = useState("");
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedSlug = slug.trim();

    if (!trimmedSlug) {
      toast.error("Please enter a slug to continue.");
      return;
    }

    router.push(`/${trimmedSlug}`);
  };

  return (
    <form onSubmit={handleSubmit} className={styles.slugForm}>
      <div className={styles.mainRow}>
        <div className={styles.slugRow}>
          <span className={styles.prefix}>notexo.in/</span>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className={styles.slugInput}
            placeholder="your name"
          />
        </div>
        <button type="submit" className={styles.cta}>
          Open Note
        </button>
      </div>
    </form>
  );
}
