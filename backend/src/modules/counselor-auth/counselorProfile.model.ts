import { Schema, model, models, type InferSchemaType } from "mongoose";

const counselorProfileSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    licenseId: { type: String, required: true },
    licenseVerified: { type: Boolean, default: false },
    specialization: { type: [String], default: [] },
    verifiedAt: { type: Date },
    isSuspended: { type: Boolean, default: false },
    // Legacy fields kept for backward compatibility.
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  {
    versionKey: false,
  },
);


counselorProfileSchema.index({ licenseVerified: 1 });
counselorProfileSchema.index({ isSuspended: 1 });

export type CounselorProfileDocument = InferSchemaType<
  typeof counselorProfileSchema
>;

export const CounselorProfileModel =
  models.CounselorProfile || model("CounselorProfile", counselorProfileSchema);
