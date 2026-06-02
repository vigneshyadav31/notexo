import mongoose from "mongoose";

const WebhookLogSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      default: null,
      index: true,
    },
    eventType: {
      type: String,
      default: null,
      index: true,
    },
    idempotencyKey: {
      type: String,
      default: null,
      index: true,
    },
    payload: {
      type: Object,
      default: {},
    },
    signatureValid: {
      type: Boolean,
      default: false,
    },
    processed: {
      type: Boolean,
      default: false,
    },
    error: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

WebhookLogSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 90 * 24 * 60 * 60 }
);

export default mongoose.models.WebhookLog ||
  mongoose.model("WebhookLog", WebhookLogSchema);
