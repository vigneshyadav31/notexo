import mongoose from "mongoose";

const FeedbackSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["bug", "feature", "general", "domain_whitelist"],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      default: null,
      lowercase: true,
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    page: {
      type: String,
      default: null,
    },
    domain: {
      type: String,
      default: null,
      lowercase: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

FeedbackSchema.index({ createdAt: -1 });

export default mongoose.models.Feedback ||
  mongoose.model("Feedback", FeedbackSchema);
