import { Schema, model, type InferSchemaType } from "mongoose";

const moderationLogSchema = new Schema(
  {
    postId: { type: Schema.Types.ObjectId, ref: "PublicPost", required: true },
    aiSignals: { type: [String], default: [] },
    aiSeverityScore: { type: Number, required: true },
    finalDecision: {
      type: String,
      enum: ["approved", "rejected", "needs_review"],
      required: true,
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    createdAt: { type: Date, default: Date.now, immutable: true },
  },
  {
    versionKey: false,
  },
);

moderationLogSchema.index({ postId: 1 });
moderationLogSchema.index({ finalDecision: 1 });

export type ModerationLogDocument = InferSchemaType<typeof moderationLogSchema>;

export const ModerationLogModel = model("ModerationLog", moderationLogSchema);
