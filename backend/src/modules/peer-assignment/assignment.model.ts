import { Schema, model, models, type InferSchemaType } from "mongoose";

export type AssignmentStatus = "offered" | "accepted" | "declined" | "expired";

const assignmentSchema = new Schema(
  {
    chatId: { type: Schema.Types.ObjectId, ref: "ChatSession", required: true },
    peerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["offered", "accepted", "declined", "expired"],
      required: true,
    },
    offeredAt: { type: Date, default: Date.now, immutable: true },
    respondedAt: { type: Date },
  },
  { versionKey: false },
);

assignmentSchema.index({ chatId: 1 });
assignmentSchema.index({ peerId: 1 });
assignmentSchema.index({ status: 1 });
assignmentSchema.index({ chatId: 1, peerId: 1, status: 1 });

export type ChatAssignmentDocument = InferSchemaType<typeof assignmentSchema>;

export const ChatAssignmentModel =
  models.ChatAssignment || model("ChatAssignment", assignmentSchema);
