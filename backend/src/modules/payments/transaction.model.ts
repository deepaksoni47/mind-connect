import { Schema, model, type InferSchemaType } from "mongoose";

const transactionLogSchema = new Schema(
  {
    paymentIntentId: {
      type: Schema.Types.ObjectId,
      ref: "PaymentIntent",
      required: true,
    },
    eventType: { type: String, required: true },
    rawPayload: { type: String, required: true },
    eventId: { type: String },
    createdAt: { type: Date, default: Date.now, immutable: true },
  },
  {
    versionKey: false,
  },
);

transactionLogSchema.index({ paymentIntentId: 1 });
transactionLogSchema.index({ createdAt: 1 });
transactionLogSchema.index({ eventId: 1 }, { unique: true, sparse: true });

export type TransactionLogDocument = InferSchemaType<
  typeof transactionLogSchema
>;

export const TransactionLogModel = model(
  "TransactionLog",
  transactionLogSchema,
);
