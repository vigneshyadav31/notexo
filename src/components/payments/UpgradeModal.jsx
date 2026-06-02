"use client";

import { useRouter } from "next/navigation";
import { Crown } from "lucide-react";
import Modal from "@/components/ui/Modal";

const FEATURE_COPY = {
  pdf_export: {
    heading: "PDF Export is a Pro Feature",
    description:
      "Export your notes as beautifully styled PDFs. Upgrade to Pro to unlock unlimited PDF exports.",
  },
  private_notes: {
    heading: "Private Note Limit Reached",
    description:
      "Free accounts can have up to 3 private notes. Upgrade to Pro for unlimited private notes.",
  },
  share_links: {
    heading: "Share Link Limit Reached",
    description:
      "Free accounts can create up to 2 share links per note. Upgrade to Pro for unlimited sharing.",
  },
};

const PAYMENTS_ENABLED = process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true";

export default function UpgradeModal({ isOpen, onClose, feature }) {
  const router = useRouter();
  const copy = FEATURE_COPY[feature] || FEATURE_COPY.pdf_export;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={copy.heading}>
      <div className="space-y-4">
        <div className="w-11 h-11 rounded-xl bg-accent-light flex items-center justify-center">
          <Crown className="w-5 h-5 text-accent" aria-hidden="true" />
        </div>
        <p className="text-sm text-text-secondary leading-relaxed">
          {copy.description}
        </p>
        {!PAYMENTS_ENABLED && (
          <p className="text-sm text-accent font-medium">
            Pro is coming soon — these limits help keep Notexo free for everyone while we grow.
          </p>
        )}

        {PAYMENTS_ENABLED ? (
          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              onClick={() => {
                onClose();
                router.push("/pricing");
              }}
              className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
            >
              View Pro Plans
            </button>
            <button
              onClick={onClose}
              className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold border border-border-default text-text-secondary rounded-lg hover:bg-hover transition-colors duration-fast"
            >
              Maybe Later
            </button>
          </div>
        ) : (
          <div className="pt-1">
            <button
              onClick={onClose}
              className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
            >
              Got it
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
