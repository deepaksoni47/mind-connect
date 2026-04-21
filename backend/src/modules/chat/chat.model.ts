import {
  Schema,
  model,
  type HydratedDocument,
  type InferSchemaType,
} from "mongoose";

export type ChatType = "ai" | "peer" | "counselor";
export type ChatStatus = "scheduled" | "active" | "ended" | "blocked";
export type ParticipantRole = "user" | "anonymous" | "peer" | "counselor" | "ai";

const participantSchema = new Schema(
  {
    id: { type: String, required: true },
    role: {
      type: String,
      enum: ["user", "anonymous", "peer", "counselor", "ai"],
      required: true,
    },
  },
  { _id: false },
);

const chatSessionSchema = new Schema(
  {
    type: { type: String, enum: ["ai", "peer", "counselor"], required: true },
    participants: { type: [participantSchema], required: true },
    status: {
      type: String,
      enum: ["scheduled", "active", "ended", "blocked"],
      default: "active",
      required: true,
    },
    counselorId: { type: Schema.Types.ObjectId, ref: "User" },
    bookingId: { type: Schema.Types.ObjectId, ref: "SessionBooking" },
    scheduledAt: { type: Date },
    startedAt: { type: Date },
    isFrozen: { type: Boolean, default: false },
    frozenAt: { type: Date },
    frozenReason: { type: String },
    escalationStatus: {
      type: String,
      enum: ["none", "in_progress", "completed"],
      default: "none",
      required: true,
    },
    peerLocked: { type: Boolean, default: false },
    riskLevel: { type: Number, default: 0 },
    lastEvaluatedAt: { type: Date },
    createdBy: { type: participantSchema, required: true },
    endedAt: { type: Date },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

chatSessionSchema.index({ status: 1 });
chatSessionSchema.index({ "participants.id": 1 });
chatSessionSchema.index({ createdAt: 1 });
chatSessionSchema.index({ counselorId: 1, status: 1, scheduledAt: 1 });

export type ChatSessionSchema = InferSchemaType<typeof chatSessionSchema>;
export type ChatSessionDocument = HydratedDocument<ChatSessionSchema>;

export const ChatSessionModel = model("ChatSession", chatSessionSchema);
