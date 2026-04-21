import { Schema, model, type InferSchemaType } from "mongoose";

const paymentIntentSchema = new Schema(
  {
    chatId: { type: Schema.Types.ObjectId, ref: "ChatSession" },
    bookingId: { type: Schema.Types.ObjectId, ref: "SessionBooking" },
    counselorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true },
    currency: { type: String, required: true },
    gateway: { type: String, enum: ["stripe", "razorpay"], required: true },
    gatewayPaymentId: { type: String, required: true },
    status: {
      type: String,
      enum: ["created", "paid", "failed", "refunded"],
      default: "created",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

paymentIntentSchema.index({ chatId: 1 });
paymentIntentSchema.index({ bookingId: 1 });
paymentIntentSchema.index({ counselorId: 1 });
paymentIntentSchema.index({ status: 1 });
paymentIntentSchema.index({ createdAt: 1 });
paymentIntentSchema.index({ gatewayPaymentId: 1 }, { unique: true });

export type PaymentIntentDocument = InferSchemaType<typeof paymentIntentSchema>;

export const PaymentIntentModel = model("PaymentIntent", paymentIntentSchema);
