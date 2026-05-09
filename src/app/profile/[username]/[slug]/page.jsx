import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";
import { getUnifiedContent } from "@/lib/notes";
import PrivateNoteClient from "./PrivateNoteClient";
import RequestAccessButtonClient from "./RequestAccessButtonClient";
import Link from "next/link";

export const metadata = {
  robots: { index: false, follow: false },
};


export default async function PrivateNotePage({ params }) {
  const { username, slug } = await params;

  if (!username || !slug) {
    return <div className="p-8 text-center text-text-secondary">Invalid URL</div>;
  }

  const session = await getServerSession(authOptions);
  await connectDB();

  // Find the note
  const note = await Note.findOne({
    slug: slug.toLowerCase(),
    namespace: "private",
  }).populate("ownerId", "username");

  // Check if note exists and belongs to the given username
  if (!note || note.ownerId?.username !== username.toLowerCase()) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-subtle flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">📝</span>
          </div>
          <h1 className="text-xl font-bold text-text-primary mb-2">
            Note not found
          </h1>
          <p className="text-sm text-text-secondary mb-6">
            This note doesn&apos;t exist or you don&apos;t have access.
          </p>
          {!session && (
            <Link
              href={`/login?callbackUrl=/@${username}/${slug}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
            >
              Log in to request access
            </Link>
          )}
        </div>
      </div>
    );
  }

  // Check expiry
  if (note.expiresAt && new Date(note.expiresAt) < new Date()) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-16 h-16 rounded-2xl bg-warning-light flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">⏰</span>
          </div>
          <h1 className="text-xl font-bold text-text-primary mb-2">
            This note has expired
          </h1>
          <p className="text-sm text-text-secondary">
            The content is no longer available.
          </p>
        </div>
      </div>
    );
  }

  const isOwner = session?.user?.id === note.ownerId?._id?.toString();
  const unifiedContent = getUnifiedContent(note);

  // Owner or public visibility
  if (note.visibility === "public" || isOwner) {
    const permission = isOwner ? "edit" : note.isReadOnly ? "view" : "edit";

    return (
      <PrivateNoteClient
        initialData={{
          id: note._id.toString(),
          slug: note.slug,
          username,
          content: unifiedContent,
          permission,
          isOwner,
          visibility: note.visibility,
        }}
      />
    );
  }

  // Check sharedWith
  if (session) {
    const sharedEntry = note.sharedWith?.find(
      (s) => s.userId?.toString() === session.user.id
    );

    if (sharedEntry) {
      if (!sharedEntry.expiresAt || new Date(sharedEntry.expiresAt) >= new Date()) {
        return (
          <PrivateNoteClient
            initialData={{
              id: note._id.toString(),
              slug: note.slug,
              username,
              content: unifiedContent,
              permission: sharedEntry.permission,
              isOwner: false,
              visibility: note.visibility,
            }}
          />
        );
      }
    }
  }

  // Denied — show request access
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-warning-light flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">🔒</span>
        </div>
        <h1 className="text-xl font-bold text-text-primary mb-2">
          Access Restricted
        </h1>
        <p className="text-sm text-text-secondary mb-6">
          You don&apos;t have permission to view this note.
        </p>
        {session ? (
          <RequestAccessButtonClient noteId={note._id.toString()} />
        ) : (
          <Link
            href={`/login?callbackUrl=/@${username}/${slug}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
          >
            Log in to request access
          </Link>
        )}
      </div>
    </div>
  );
}
