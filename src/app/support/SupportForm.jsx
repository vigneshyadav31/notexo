"use client";

import { useState, useRef } from "react";
import styles from "./support.module.css";
import { toast } from "react-hot-toast";

const SupportForm = () => {
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Refs for Enter key navigation
  const slugRef = useRef(null);
  const descriptionRef = useRef(null);
  const emailRef = useRef(null);
  const submitRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!slug.trim()) return toast.error("Please enter the note name (slug)");
    if (!description.trim()) return toast.error("Please describe your issue");
    if (!acknowledged) return toast.error("Please acknowledge that recovery is not guaranteed");

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, description, email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");

      toast.success("Support request submitted successfully!");
      setSlug("");
      setDescription("");
      setEmail("");
      setAcknowledged(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Enter key navigation
  const handleKeyDown = (e, nextRef) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (nextRef && nextRef.current) {
        nextRef.current.focus();
      } else {
        // If no next ref, submit form
        submitRef.current.click();
      }
    }
  };

  return (
    <article aria-labelledby="support-form-heading" className={styles.formWrapper}>
      <h2 id="support-form-heading" className={styles.formHeading}>
        Submit a Recovery Request
      </h2>
      <form onSubmit={handleSubmit} className={styles.form}>
        <fieldset className={styles.fieldset}>
          <label htmlFor="slug" className={styles.label}>Note Name (Slug) *</label>
          <input
            ref={slugRef}
            id="slug"
            type="text"
            placeholder="e.g., meeting-notes"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, descriptionRef)}
            required
            className={styles.input}
          />
        </fieldset>

        <fieldset className={styles.fieldset}>
          <label htmlFor="description" className={styles.label}>Description *</label>
          <textarea
            ref={descriptionRef}
            id="description"
            placeholder="Please describe why you need access and provide any proof of ownership"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, emailRef)}
            rows={6}
            required
            className={styles.textarea}
          />
        </fieldset>

        <fieldset className={styles.fieldset}>
          <label htmlFor="email" className={styles.label}>Contact Email (Optional)</label>
          <input
            ref={emailRef}
            id="email"
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, submitRef)}
            className={styles.input}
          />
        </fieldset>

        <fieldset className={styles.checkboxContainer}>
          <input
            type="checkbox"
            id="acknowledge"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
            className={styles.checkbox}
          />
          <label htmlFor="acknowledge" className={styles.checkboxLabel}>
            I understand that password recovery is not guaranteed and requires manual verification
          </label>
        </fieldset>

        <button
          ref={submitRef}
          type="submit"
          disabled={isSubmitting}
          className={styles.button}
        >
          {isSubmitting ? "Submitting..." : "Submit Recovery Request"}
        </button>
      </form>
    </article>
  );
};

export default SupportForm;
