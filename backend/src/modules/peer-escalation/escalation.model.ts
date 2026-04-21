import { Schema, model, models, type InferSchemaType } from "mongoose";

const escalationSchema = new Schema(
  {
    chatId: { type: Schema.Types.ObjectId, ref: "ChatSession", required: true },
    triggeredBy: { type: String, enum: ["system"], default: "system" },
    riskLevel: { type: Number, required: true },
    escalatedAt: { type: Date, default: Date.now, immutable: true },
    handledBy: { type: Schema.Types.ObjectId, ref: "User" },
    handledAt: { type: Date },
  },
  { versionKey: false },
);

escalationSchema.index({ chatId: 1 }, { unique: true });
escalationSchema.index({ riskLevel: 1 });
escalationSchema.index({ escalatedAt: 1 });
escalationSchema.index({ handledBy: 1 });

export type EscalationLogDocument = InferSchemaType<typeof escalationSchema>;

export const EscalationLogModel =
  models.EscalationLog || model("EscalationLog", escalationSchema);
