import { getNoteBySlugAndNamespace, getUnifiedContent } from "@/lib/notes";
import PublicNoteClient from "./PublicNoteClient";

export const metadata = {
  robots: { index: false, follow: false },
};


export default async function PublicNotePage({ params }) {
  const { slug } = await params;

  if (!slug) {
    return <div className="p-8 text-center text-text-secondary">Missing slug</div>;
  }

  // Validate slug format
  if (!/^[a-zA-Z0-9_-]+$/.test(slug)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-16 h-16 rounded-2xl bg-error-light flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">⚠️</span>
          </div>
          <h1 className="text-xl font-bold text-text-primary mb-2">
            Invalid URL
          </h1>
          <p className="text-sm text-text-secondary">
            Note URLs can only contain letters, numbers, hyphens, and underscores.
          </p>
        </div>
      </div>
    );
  }

  const normalizedSlug = slug.toLowerCase();
  let note = null;
  let showExpiredBanner = false;

  try {
    note = await getNoteBySlugAndNamespace(normalizedSlug, "public");
  } catch (err) {
    // DB connection failed — still show the editor with empty content
    console.error("DB connection failed, rendering empty editor:", err.message);
  }

  // Note expiry behavior:
  // If the note has expired, MongoDB TTL should have deleted it.
  // If for some reason it still exists with a past expiresAt, treat as fresh.
  if (note?.expiresAt && new Date(note.expiresAt) < new Date()) {
    // Note has expired — treat as fresh empty note with banner
    note.expiresAt = null;
    note.content = "";
    showExpiredBanner = true;
    await note.save();
  }

  // Check password protection
  const isPasswordProtected = !!note?.passwordHash;
  const isReadOnly = !!note?.isReadOnly;

  // Mode 3 (password + NOT read-only): gate content — show password gate, pass ZERO content
  // Mode 4 (password + read-only): show content — read-only is public-facing
  const shouldGateContent = isPasswordProtected && !isReadOnly;

  // Get unified content (backward-compat: content → normalContent → notionContent)
  const unifiedContent = getUnifiedContent(note);

  const initialData = note
    ? {
        id: note._id.toString(),
        slug: note.slug,
        content: shouldGateContent ? null : unifiedContent,
        isReadOnly,
        isPasswordProtected,
        hasContent: !!unifiedContent,
        showExpiredBanner: false,
      }
    : {
        id: null,
        slug: normalizedSlug,
        content: null,
        isReadOnly: false,
        isPasswordProtected: false,
        hasContent: false,
        showExpiredBanner,
      };

  return <PublicNoteClient initialData={initialData} />;
}
