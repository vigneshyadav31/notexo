
import React from "react";
import NoteClient from "@/components/NoteClient";
import { getNoteBySlug } from "@/lib/notes";
import { redirect } from "next/navigation";

export default async function Page(routerContext) {
  const { slug } = await routerContext.params;
  if (!slug) {
    return <div>Missing slug</div>;
  }

  const note = await getNoteBySlug(slug, true);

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
  };


  return <NoteClient initialData={initialData} />;
}
