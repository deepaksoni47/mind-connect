import { Schema, model, models, type InferSchemaType } from "mongoose";

const counselorReportSchema = new Schema(
  {
    chatId: { type: Schema.Types.ObjectId, ref: "ChatSession", required: true },
    counselorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    summary: { type: String, required: true },
    riskAssessment: {
      type: String,
      enum: ["low", "medium", "high"],
      required: true,
    },
    followUpRecommended: { type: Boolean, required: true },
    createdAt: { type: Date, default: Date.now, immutable: true },
  },
  { versionKey: false },
);

counselorReportSchema.index({ chatId: 1 }, { unique: true });
counselorReportSchema.index({ counselorId: 1 });
counselorReportSchema.index({ createdAt: 1 });

export type CounselorSessionReportDocument = InferSchemaType<
  typeof counselorReportSchema
>;

export const CounselorSessionReportModel =
  models.CounselorSessionReport ||
  model("CounselorSessionReport", counselorReportSchema);
