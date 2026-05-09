import { connectDB } from "@/lib/mongodb";
import ShareLink from "@/models/ShareLink";
import Note from "@/models/note";
import { getUnifiedContent } from "@/lib/notes";
import ShareLinkClient from "./ShareLinkClient";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function ShareLinkPage({ params }) {
  const { token } = await params;

  await connectDB();

  const shareLink = await ShareLink.findOne({ token });

  if (!shareLink || shareLink.isRevoked) {
    return <ExpiredLinkUI />;
  }

  if (shareLink.expiresAt && new Date(shareLink.expiresAt) < new Date()) {
    return <ExpiredLinkUI />;
  }

  const note = await Note.findById(shareLink.noteId);

  if (!note) {
    return <ExpiredLinkUI />;
  }

  if (note.expiresAt && new Date(note.expiresAt) < new Date()) {
    return <ExpiredLinkUI />;
  }

  const unifiedContent = getUnifiedContent(note);

  // NEVER expose ownerId or username
  const initialData = {
    noteId: note._id.toString(),
    slug: note.slug,
    content: unifiedContent,
    permission: shareLink.permission,
    token,
  };

  return <ShareLinkClient initialData={initialData} />;
}

function ExpiredLinkUI() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-error-light flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">🔗</span>
        </div>
        <h1 className="text-xl font-bold text-text-primary mb-2">
          This link has expired or been revoked
        </h1>
        <p className="text-sm text-text-secondary">
          The share link you&apos;re trying to access is no longer valid. Please
          contact the note owner for a new link.
        </p>
      </div>
    </div>
  );
}
