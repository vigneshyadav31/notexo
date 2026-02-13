
import React from "react";
import NoteClient from "@/components/NoteClient";
import { getNoteBySlug } from "@/lib/notes";
import { redirect } from "next/navigation";
import InvalidSlug from "@/components/InvalidSlug";

export default async function Page(routerContext) {
  const { slug } = await routerContext.params;
  if (!slug) {
    return <div>Missing slug</div>;
  }

  const validSlugRegex = /^[a-zA-Z0-9]+$/;
  if (!validSlugRegex.test(slug)) {
    return <InvalidSlug />;
  }

  const note = await getNoteBySlug(slug.toLowerCase(), true);

  // If it's protected and NOT read-only => private. Redirect to login.
  if (note?.isProtected && !note?.isReadOnly) {
    return redirect(`/login/${slug}`);
  }


  const initialData = {
    slug: note.slug,
    content: note.content || "",
    isProtected: !!note.isProtected,
    isReadOnly: !!note.isReadOnly,
    updatedAt: note.updatedAt,
    visits: note.visits || 0,
  };


  return <NoteClient initialData={initialData} />;
}
