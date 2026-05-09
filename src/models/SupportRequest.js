import mongoose from "mongoose";

const SupportRequestSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["password_recovery"],
      default: "password_recovery",
      required: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
    },
    namespace: {
      type: String,
      default: "public",
    },
    claimantEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    ownershipProof: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "resolved", "rejected"],
      default: "pending",
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    resolution: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

SupportRequestSchema.index({ claimantEmail: 1, createdAt: -1 });
SupportRequestSchema.index({ status: 1, createdAt: -1 });

export default mongoose.models.SupportRequest ||
  mongoose.model("SupportRequest", SupportRequestSchema);
