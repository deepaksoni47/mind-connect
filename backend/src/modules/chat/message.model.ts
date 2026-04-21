import { Schema, model, type InferSchemaType } from "mongoose";

const messageSchema = new Schema(
  {
    chatId: { type: Schema.Types.ObjectId, ref: "ChatSession", required: true },
    senderType: {
      type: String,
      enum: ["user", "anonymous", "peer", "counselor", "ai", "system"],
      required: true,
    },
    content: { type: String, required: true },
    flagged: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now, immutable: true },
  },
  {
    versionKey: false,
  },
);

messageSchema.index({ chatId: 1, createdAt: 1 });

export type MessageDocument = InferSchemaType<typeof messageSchema>;
export type MessageSenderType = MessageDocument["senderType"];

export const MessageModel = model("Message", messageSchema);
