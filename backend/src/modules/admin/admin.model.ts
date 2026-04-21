import { Schema, model, type InferSchemaType } from "mongoose";

const adminActionLogSchema = new Schema(
  {
    adminId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    actionType: { type: String, required: true },
    targetEntity: { type: String, required: true },
    targetId: { type: String, required: true },
    reason: { type: String, required: true },
    createdAt: { type: Date, default: Date.now, immutable: true },
  },
  {
    versionKey: false,
  },
);

adminActionLogSchema.index({ adminId: 1 });
adminActionLogSchema.index({ actionType: 1 });
adminActionLogSchema.index({ createdAt: 1 });

const consentRecordSchema = new Schema(
  {
    sessionId: { type: String, required: true },
    consentType: { type: String, required: true },
    granted: { type: Boolean, required: true },
    createdAt: { type: Date, default: Date.now, immutable: true },
  },
  {
    versionKey: false,
  },
);

consentRecordSchema.index({ sessionId: 1 });
consentRecordSchema.index({ consentType: 1 });

const deletionRequestSchema = new Schema(
  {
    sessionId: { type: String, required: true },
    requestedAt: { type: Date, default: Date.now, immutable: true },
    processedAt: { type: Date },
    status: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending",
    },
  },
  {
    versionKey: false,
  },
);

deletionRequestSchema.index({ sessionId: 1 });
deletionRequestSchema.index({ status: 1 });

export type AdminActionLogDocument = InferSchemaType<
  typeof adminActionLogSchema
>;
export type ConsentRecordDocument = InferSchemaType<typeof consentRecordSchema>;
export type DeletionRequestDocument = InferSchemaType<
  typeof deletionRequestSchema
>;

export const AdminActionLogModel = model(
  "AdminActionLog",
  adminActionLogSchema,
);
export const ConsentRecordModel = model("ConsentRecord", consentRecordSchema);
export const DeletionRequestModel = model(
  "DeletionRequest",
  deletionRequestSchema,
);
