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
        },
        permission: {
          type: String,
          enum: ["view", "edit"],
          default: "view",
        },
        expiresAt: {
          type: Date,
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
