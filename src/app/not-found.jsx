import Link from "next/link";
import { FileText, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-subtle border border-border-default flex items-center justify-center mx-auto mb-6">
          <FileText className="w-7 h-7 text-text-tertiary" />
        </div>
        <div className="text-5xl font-extrabold text-text-primary mb-2 tracking-tight">
          404
        </div>
        <h1 className="text-xl font-bold text-text-primary mb-2">
          Page not found
        </h1>
        <p className="text-sm text-text-secondary mb-8 leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          You can create a new note by typing any URL.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
          >
            <ArrowLeft className="w-4 h-4" />
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
