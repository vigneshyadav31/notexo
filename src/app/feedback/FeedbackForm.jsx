"use client";

import { useState, useRef } from "react";
import styles from "./feedback.module.css";
import { toast } from "react-hot-toast";

const FeedbackForm = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // refs to manage Enter navigation
  const titleRef = useRef();
  const descRef = useRef();
  const emailRef = useRef();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Please enter a title");
      return;
    }
    if (!description.trim()) {
      toast.error("Please describe your feedback");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, email }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");

      toast.success("Thank you for your feedback! We appreciate it.");
      setTitle("");
      setDescription("");
      setEmail("");
      titleRef.current.focus();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e, nextRef) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (nextRef) {
        nextRef.current.focus();
      } else {
        handleSubmit(e);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div>
        <label htmlFor="title">Title *</label>
        <input
          id="title"
          type="text"
          placeholder="Brief summary of your feedback"
          value={title}
          ref={titleRef}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => handleKeyDown(e, descRef)}
          required
          className={styles.input}
        />
      </div>

      <div>
        <label htmlFor="description">Description *</label>
        <textarea
          id="description"
          rows={6}
          placeholder="Please provide as much detail as possible..."
          value={description}
          ref={descRef}
          onChange={(e) => setDescription(e.target.value)}
          onKeyDown={(e) => handleKeyDown(e, emailRef)}
          required
          className={styles.textarea}
        />
      </div>

      <div>
        <label htmlFor="email">Contact Email (Optional)</label>
        <input
          id="email"
          type="email"
          placeholder="your@email.com"
          value={email}
          ref={emailRef}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => handleKeyDown(e, null)}
          className={styles.input}
        />
        <p className={styles.helperText}>
          Leave your email if you'd like us to follow up with you.
        </p>
      </div>

      <button type="submit" disabled={isSubmitting} className={styles.button}>
        {isSubmitting ? "Submitting..." : "Submit Feedback"}
      </button>
    </form>
  );
};

export default FeedbackForm;
