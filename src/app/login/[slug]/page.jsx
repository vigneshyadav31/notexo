// src/app/login/[slug]/page.jsx
import React from "react";
import { getNoteBySlug } from "@/lib/notes";
import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";

/**
 * Server Component for /login/:slug
 * - If note not protected -> redirect to /:slug
 * - Otherwise render client-side LoginForm
 */
export default async function LoginPage({ params }) {
 const { slug } = await params;
  if (!slug) {
    return <div>Missing slug</div>;
  }

  const note = await getNoteBySlug(slug, false);

  console.log("LoginPage fetched note:", note);

  if (!note || !note.isProtected) {
    return redirect(`/${slug}`);
  }
  console.log("Rendering LoginForm for protected note:", slug);
  return (
    <h1>
      <LoginForm slug={slug} />;
    </h1>
  );
}
