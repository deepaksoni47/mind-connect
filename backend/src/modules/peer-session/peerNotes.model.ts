import { Schema, model, models, type InferSchemaType } from "mongoose";

const peerNotesSchema = new Schema(
  {
    chatId: { type: Schema.Types.ObjectId, ref: "ChatSession", required: true },
    peerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    notes: { type: String, required: true },
    createdAt: { type: Date, default: Date.now, immutable: true },
  },
  { versionKey: false },
);

peerNotesSchema.index({ chatId: 1 });
peerNotesSchema.index({ peerId: 1 });
peerNotesSchema.index({ createdAt: 1 });
peerNotesSchema.index({ chatId: 1, peerId: 1 }, { unique: true });

export type PeerSessionNoteDocument = InferSchemaType<typeof peerNotesSchema>;

export const PeerSessionNoteModel =
  models.PeerSessionNote || model("PeerSessionNote", peerNotesSchema);
