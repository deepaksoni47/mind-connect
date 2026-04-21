import { Schema, model, models, type InferSchemaType } from "mongoose";

const sessionBookingSchema = new Schema(
  {
    counselorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false, // Optional for initial booking requests
    },
    requestedBySessionId: { type: String, required: true },
    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, required: true },
    status: {
      type: String,
      enum: [
        "requested",
        "pending",
        "confirmed",
        "cancelled",
        "expired",
        "completed",
      ],
      default: "requested",
      required: true,
    },
    paymentIntentId: { type: String },
    createdAt: { type: Date, default: Date.now, immutable: true },
    confirmedAt: { type: Date },
    expiresAt: { type: Date },
    metadata: { type: Schema.Types.Mixed }, // For flexible data like preferredDay, preferredTime, concerns
  },
  { versionKey: false },
);

sessionBookingSchema.index({ counselorId: 1 });
sessionBookingSchema.index({ scheduledAt: 1 });
sessionBookingSchema.index({ status: 1 });
sessionBookingSchema.index(
  { paymentIntentId: 1 },
  { unique: true, sparse: true },
);
sessionBookingSchema.index({ counselorId: 1, scheduledAt: 1, status: 1 });
sessionBookingSchema.index({ expiresAt: 1 });

export type SessionBookingDocument = InferSchemaType<
  typeof sessionBookingSchema
>;

export const SessionBookingModel =
  models.SessionBooking || model("SessionBooking", sessionBookingSchema);
