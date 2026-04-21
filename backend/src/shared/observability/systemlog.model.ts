import { Schema, model, type InferSchemaType } from "mongoose";

const systemLogSchema = new Schema(
  {
    level: {
      type: String,
      enum: ["info", "warn", "error", "critical"],
      required: true,
    },
    service: { type: String, required: true },
    message: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed },
    correlationId: { type: String },
    createdAt: { type: Date, default: Date.now, immutable: true },
  },
  {
    versionKey: false,
  },
);

systemLogSchema.index({ level: 1 });
systemLogSchema.index({ service: 1 });
systemLogSchema.index({ createdAt: 1 });

export type SystemLogDocument = InferSchemaType<typeof systemLogSchema>;

export const SystemLogModel = model("SystemLog", systemLogSchema);
