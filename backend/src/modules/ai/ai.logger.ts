import { Schema, model, type InferSchemaType } from "mongoose";

const aiInteractionSchema = new Schema(
  {
    chatId: { type: Schema.Types.ObjectId, ref: "ChatSession" },
    messageId: { type: Schema.Types.ObjectId, ref: "Message" },
    promptVersion: { type: String, required: true },
    aiResponse: { type: String, required: true },
    overridden: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now, immutable: true },
  },
  {
    versionKey: false,
  },
);

aiInteractionSchema.index({ chatId: 1 });
aiInteractionSchema.index({ createdAt: 1 });

export type AiInteractionLogDocument = InferSchemaType<
  typeof aiInteractionSchema
>;

export const AiInteractionLogModel = model(
  "AiInteractionLog",
  aiInteractionSchema,
);
