// src/components/LoginForm.jsx
"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import styles from "../app/login/[slug]/login.module.css"; // reuse your login CSS

export default function LoginForm({ slug }) {
  console.log("LoginForm rendered for slug:", slug);
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/note/unlock/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          toast.error("Invalid password");
        } else if (res.status === 429) {
          const retry = res.headers.get("Retry-After");
          toast.error(`Too many attempts. Retry after ${retry || "a while"}.`);
        } else {
          toast.error(data?.message || "Failed");
        }
      } else {
        toast.success("Unlocked");
        // redirect to the note page
        router.push(`/${slug}`);
      }
    } catch (err) {
      console.error("Unlock error:", err);
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.loginBox}>
        <h2 className={styles.loginTitle}>Enter password for {slug}</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={styles.passwordInput}
            required
          />
          <button type="submit" disabled={loading} className={styles.loginBtn}>
            {loading ? "Checking..." : "Unlock"}
          </button>
        </form>
        <p className={styles.toast}>
          If you forget the password the note is unrecoverable. Be careful.
        </p>
      </div>
    </div>
  );
}
