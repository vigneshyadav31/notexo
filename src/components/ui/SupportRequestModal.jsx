"use client";

import { useState, useCallback } from "react";
import Modal from "@/components/ui/Modal";
import toast from "react-hot-toast";
import { Loader2, Send } from "lucide-react";
import { MIN_OWNERSHIP_PROOF_LENGTH, EMAIL_REGEX } from "@/lib/constants";

/**
 * SupportRequestModal — Modal for requesting password recovery on a public note.
 * Called from the password gate screen in PublicNoteClient.
 */
export default function SupportRequestModal({ slug, isOpen, onClose }) {
  const [email, setEmail] = useState("");
  const [proof, setProof] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleEmailChange = useCallback((e) => {
    setEmail(e.target.value);
  }, []);

  const handleProofChange = useCallback((e) => {
    setProof(e.target.value);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (proof.trim().length < MIN_OWNERSHIP_PROOF_LENGTH) {
      toast.error(`Ownership proof must be at least ${MIN_OWNERSHIP_PROOF_LENGTH} characters`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/support/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          claimantEmail: email.trim(),
          ownershipProof: proof.trim(),
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSubmitted(true);
      } else if (res.status === 429) {
        toast.error("You've submitted too many requests. Please wait 24 hours.");
      } else {
        toast.error(data.message || "Failed to submit request");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [email, proof, slug]);

  const handleClose = useCallback(() => {
    setEmail("");
    setProof("");
    setSubmitted(false);
    setLoading(false);
    onClose();
  }, [onClose]);

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Request Access to This Note">
      {submitted ? (
        <div className="text-center py-4">
          <div className="w-12 h-12 rounded-full bg-success-light flex items-center justify-center mx-auto mb-3">
            <span className="text-xl">✅</span>
          </div>
          <p className="text-sm font-semibold text-text-primary mb-1">Request submitted!</p>
          <p className="text-sm text-text-secondary mb-4">
            We'll review your request and respond to your email within 24 hours.
          </p>
          <button
            onClick={handleClose}
            className="px-5 py-2 text-sm font-medium bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast"
          >
            Close
          </button>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-4">
          <p className="text-sm text-text-secondary">
            Prove you own or have a right to access this note. Describe what content
            was in it, when you created it, or any other proof of ownership.
          </p>

          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Your email address
            </label>
            <input
              type="email"
              value={email}
              onChange={handleEmailChange}
              placeholder="you@example.com"
              className="w-full px-3 py-2.5 text-sm bg-subtle border border-border-default rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-focus-ring text-text-primary placeholder:text-text-tertiary"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">
              Describe the note content or prove ownership
            </label>
            <textarea
              value={proof}
              onChange={handleProofChange}
              rows={5}
              placeholder="e.g. The note contained my meeting notes from March 12th. I created it about 3 weeks ago and it had a section about..."
              className="w-full px-3 py-2.5 text-sm bg-subtle border border-border-default rounded-lg outline-none focus:border-accent focus:ring-2 focus:ring-focus-ring text-text-primary placeholder:text-text-tertiary resize-none"
            />
            <div className="flex justify-between mt-1">
              <p className="text-xs text-text-tertiary">
                Min {MIN_OWNERSHIP_PROOF_LENGTH} characters
              </p>
              <p className={`text-xs ${proof.length < MIN_OWNERSHIP_PROOF_LENGTH ? "text-text-tertiary" : "text-success"}`}>
                {proof.length} chars
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-text-secondary border border-border-default rounded-lg hover:bg-hover transition-colors duration-fast"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-primary-btn text-text-inverted rounded-lg hover:bg-primary-btn-hover transition-colors duration-fast disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Submit Request
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
