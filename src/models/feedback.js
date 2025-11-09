
import { connectAdminDB } from "@/lib/mongodb.js";
import mongoose from "mongoose";

const FeedbackSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    email: { type: String },
  },
  { timestamps: true }
);

let FeedbackModel;

export const getAdminFeedbackModel = async () => {
  const adminDb = await connectAdminDB();


  if (FeedbackModel) return FeedbackModel;
  
  FeedbackModel = adminDb.model("Feedback", FeedbackSchema);
  return FeedbackModel;
};
