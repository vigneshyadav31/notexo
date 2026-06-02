import mongoose from "mongoose";

const NoteSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    namespace: {
      type: String,
      enum: ["public", "private"],
      default: "public",
      required: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    // Unified content field — single Tiptap JSON document
    content: {
      type: Object,
      default: null,
    },
    visibility: {
      type: String,
      enum: ["public", "private"],
      default: "public",
    },
    isReadOnly: {
      type: Boolean,
      default: false,
    },
    passwordHash: {
      type: String,
      default: null,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    sharedWith: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        permission: {
          type: String,
          enum: ["view", "edit"],
          default: "view",
          required: true,
        },
        expiresAt: {
          type: Date,
          default: null,
        },
        // How this access was granted: directly by the owner (typing a username)
        // or by approving an access request. Informational for the UI/audit trail.
        source: {
          type: String,
          enum: ["direct", "approval"],
          default: "direct",
        },
        accessRequestId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "AccessRequest",
          default: null,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Unique compound index for namespace isolation
NoteSchema.index({ slug: 1, namespace: 1 }, { unique: true });

// TTL index for auto-expiry (MongoDB checks every 60 seconds)
NoteSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Owner lookup
NoteSchema.index({ ownerId: 1 });

export default mongoose.models.Note || mongoose.model("Note", NoteSchema);
