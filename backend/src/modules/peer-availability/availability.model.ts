import { Schema, model, models, type InferSchemaType } from "mongoose";

export type AvailabilityStatus = "available" | "busy" | "offline";

const availabilitySchema = new Schema(
  {
    peerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ["available", "busy", "offline"],
      required: true,
      default: "offline",
    },
    manualStatus: {
      type: String,
      enum: ["available", "busy", "offline"],
      required: true,
      default: "offline",
    },
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
  },
);

availabilitySchema.index({ status: 1 });

export type PeerAvailabilityDocument = InferSchemaType<
  typeof availabilitySchema
>;

export const PeerAvailabilityModel =
  models.PeerAvailability || model("PeerAvailability", availabilitySchema);
