import mongoose from "mongoose";

const ShareLinkSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    noteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Note",
      required: true,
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
    isRevoked: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

ShareLinkSchema.index({ noteId: 1 });

export default mongoose.models.ShareLink ||
  mongoose.model("ShareLink", ShareLinkSchema);
