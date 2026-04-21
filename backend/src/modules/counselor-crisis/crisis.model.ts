import { Schema, model, models, type InferSchemaType } from "mongoose";

const crisisActionSchema = new Schema(
  {
    chatId: { type: Schema.Types.ObjectId, ref: "ChatSession", required: true },
    counselorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    actionType: {
      type: String,
      enum: [
        "resource_push",
        "safety_message",
        "freeze_chat",
        "alert_supervisor",
      ],
      required: true,
    },
    triggeredAt: { type: Date, default: Date.now, immutable: true },
    metadata: { type: Schema.Types.Mixed },
  },
  { versionKey: false },
);

crisisActionSchema.index({ chatId: 1 });
crisisActionSchema.index({ counselorId: 1 });
crisisActionSchema.index({ actionType: 1 });
crisisActionSchema.index({ triggeredAt: 1 });

export type CrisisActionLogDocument = InferSchemaType<
  typeof crisisActionSchema
>;

export const CrisisActionLogModel =
  models.CrisisActionLog || model("CrisisActionLog", crisisActionSchema);
