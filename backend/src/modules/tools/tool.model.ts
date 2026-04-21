import { Schema, model, type InferSchemaType } from "mongoose";

export const TOOL_TYPES = ["breathing", "grounding", "focus", "calm"] as const;
export type ToolType = (typeof TOOL_TYPES)[number];

const stressToolSchema = new Schema(
  {
    name: { type: String, required: true },
    type: { type: String, enum: TOOL_TYPES, required: true },
    steps: { type: [String], default: [] },
    durationInSeconds: { type: Number, required: true },
    isActive: { type: Boolean, default: true },
  },
  {
    versionKey: false,
  },
);

stressToolSchema.index({ type: 1 });
stressToolSchema.index({ isActive: 1 });

export type StressToolDocument = InferSchemaType<typeof stressToolSchema>;

export const StressToolModel = model("StressTool", stressToolSchema);
