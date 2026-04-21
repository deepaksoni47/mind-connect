import { Schema, model, type InferSchemaType } from "mongoose";

const journalEntrySchema = new Schema(
  {
    ownerSessionId: { type: String, required: true },
    encryptedContent: { type: String, required: true },
    iv: { type: String, required: true },
    keyId: { type: String, default: "default-key" },
    aiOptIn: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

journalEntrySchema.index({ ownerSessionId: 1 });
journalEntrySchema.index({ createdAt: 1 });

export type JournalEntryDocument = InferSchemaType<typeof journalEntrySchema>;

export const JournalEntryModel = model("JournalEntry", journalEntrySchema);
