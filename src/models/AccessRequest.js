import mongoose from "mongoose";

const AccessRequestSchema = new mongoose.Schema(
  {
    noteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Note",
      required: true,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "revoked"],
      default: "pending",
    },
    requestedAt: {
      type: Date,
      default: Date.now,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    resolvedPermission: {
      type: String,
      enum: ["view", "edit", null],
      default: null,
    },
    resolvedExpiry: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

AccessRequestSchema.index({ noteId: 1, requestedBy: 1 });
AccessRequestSchema.index({ noteId: 1, status: 1 });

export default mongoose.models.AccessRequest ||
  mongoose.model("AccessRequest", AccessRequestSchema);
