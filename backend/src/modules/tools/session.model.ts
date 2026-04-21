import { Schema, model, type InferSchemaType } from "mongoose";

const toolSessionSchema = new Schema(
  {
    toolId: { type: Schema.Types.ObjectId, ref: "StressTool", required: true },
    sessionOwnerId: { type: String, required: true },
    startedAt: { type: Date, default: Date.now, immutable: true },
    completedAt: { type: Date },
  },
  {
    versionKey: false,
  },
);

toolSessionSchema.index({ toolId: 1 });
toolSessionSchema.index({ sessionOwnerId: 1 });
toolSessionSchema.index({ startedAt: 1 });

toolSessionSchema.index(
  { sessionOwnerId: 1, toolId: 1, startedAt: -1 },
  { name: "recent_session_lookup" },
);

export type ToolSessionDocument = InferSchemaType<typeof toolSessionSchema>;

export const ToolSessionModel = model("ToolSession", toolSessionSchema);
