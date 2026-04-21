import { Schema, model, models, type InferSchemaType } from "mongoose";

const peerProfileSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    trainingVerified: { type: Boolean, default: false },
    verifiedAt: { type: Date },
    maxConcurrentChats: { type: Number, default: 2 },
    currentChats: { type: Number, default: 0 },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
  },
);

export type PeerProfileDocument = InferSchemaType<typeof peerProfileSchema>;

export const PeerProfileModel =
  models.PeerProfile || model("PeerProfile", peerProfileSchema);
