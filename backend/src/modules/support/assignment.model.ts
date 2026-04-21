import { Schema, model, type InferSchemaType } from "mongoose";

const assignmentSchema = new Schema(
  {
    chatId: { type: Schema.Types.ObjectId, ref: "ChatSession", required: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: ["peer", "counselor"], required: true },
    assignedAt: { type: Date, default: Date.now, immutable: true },
    releasedAt: { type: Date },
  },
  {
    versionKey: false,
  },
);

assignmentSchema.index({ chatId: 1 });
assignmentSchema.index({ assignedTo: 1 });
assignmentSchema.index({ chatId: 1, role: 1, releasedAt: 1 });

export type AssignmentDocument = InferSchemaType<typeof assignmentSchema>;

export const AssignmentModel = model("Assignment", assignmentSchema);
