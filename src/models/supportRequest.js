import { connectAdminDB } from "../lib/mongodb.js";
import mongoose from "mongoose";

const SupportRequestSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true },
    description: { type: String, required: true },
    email: { type: String },
  },
  { timestamps: true }
);

let SupportRequestModel;

export const getAdminSupportRequestModel = async () => {
  const adminDb = await connectAdminDB();

  // Reuse model if already created
  if (SupportRequestModel) return SupportRequestModel;

  SupportRequestModel = adminDb.model("SupportRequest", SupportRequestSchema);
  return SupportRequestModel;
};
