import mongoose from "mongoose";

const SupportRequestSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true },
    description: { type: String, required: true },
    email: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.SupportRequest || mongoose.model("SupportRequest", SupportRequestSchema);
