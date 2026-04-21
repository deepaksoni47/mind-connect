import { Schema, model, models, type InferSchemaType } from "mongoose";

const counselorNoteSchema = new Schema(
  {
    chatId: { type: Schema.Types.ObjectId, ref: "ChatSession", required: true },
    counselorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now, immutable: true },
  },
  { versionKey: false },
);

counselorNoteSchema.index({ chatId: 1 });
counselorNoteSchema.index({ counselorId: 1 });
counselorNoteSchema.index({ createdAt: 1 });

export type CounselorSessionNoteDocument = InferSchemaType<
  typeof counselorNoteSchema
>;

export const CounselorSessionNoteModel =
  models.CounselorSessionNote ||
  model("CounselorSessionNote", counselorNoteSchema);
