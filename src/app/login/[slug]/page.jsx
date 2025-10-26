"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import styles from "./login.module.css";

export default function LoginPage() {
  const { slug } = useParams();
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    const checkNote = async () => {
      try {
        const res = await fetch(`/api/note/isprotected/${slug}`);
        const data = await res.json();
        if (!data.isProtected) {
          router.push(`/${slug}`); 
        }
      } catch (err) {
        console.error("Failed to check note:", err);
      }
    };

    checkNote();
  }, [slug, router]);

  const handleLogin = async () => {
    try {
      const response = await fetch(`/api/note/protected/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (response.status === 200) {
        sessionStorage.setItem(`auth-${slug}`, password);
        router.push(`/${slug}`);
      } else if (response.status === 401) {
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      } else {
        console.error("Unexpected response:", response.status);
      }
    } catch (err) {
      console.error("Login failed:", err);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.loginBox}>
        <h2 className={styles.loginTitle}>Enter Password</h2>

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={styles.passwordInput}
        />

        <button className={styles.loginBtn} onClick={handleLogin}>
          Login
        </button>

        <div
          className={`${styles.toast} ${
            showToast ? styles.showToast : ""
          }`}
        >
          Incorrect password!
        </div>
      </div>
    </div>
  );
}
