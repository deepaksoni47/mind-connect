import { Schema, model, type InferSchemaType } from "mongoose";

const riskLogSchema = new Schema(
  {
    chatId: { type: Schema.Types.ObjectId, ref: "ChatSession", required: true },
    messageId: { type: Schema.Types.ObjectId, ref: "Message", required: true },
    aiSignals: { type: [String], default: [] },
    aiSeverityScore: { type: Number, required: true },
    aiConfidence: { type: Number, required: true },
    finalRiskLevel: { type: Number, required: true },
    systemAction: { type: String, required: true },
    createdAt: { type: Date, default: Date.now, immutable: true },
  },
  {
    versionKey: false,
  },
);

riskLogSchema.index({ chatId: 1 });
riskLogSchema.index({ finalRiskLevel: 1 });
riskLogSchema.index({ createdAt: 1 });

export type RiskLogDocument = InferSchemaType<typeof riskLogSchema>;

export const RiskLogModel = model("RiskLog", riskLogSchema);
