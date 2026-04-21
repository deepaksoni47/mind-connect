import { Schema, model, type InferSchemaType, Types } from "mongoose";

const anonymousSessionSchema = new Schema(
  {
    sessionToken: { type: String, required: true, unique: true },
    sessionTokenHash: { type: String, required: true, unique: true },
    role: { type: String, enum: ["anonymous"], default: "anonymous" },
    createdAt: { type: Date, default: Date.now, immutable: true },
    expiresAt: { type: Date, required: true },
  },
  {
    versionKey: false,
  },
);

anonymousSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const userSessionSchema = new Schema(
  {
    sessionToken: { type: String, required: true, unique: true },
    sessionTokenHash: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    role: {
      type: String,
      enum: ["user", "peer", "counselor", "admin"],
      required: true,
    },
    createdAt: { type: Date, default: Date.now, immutable: true },
    expiresAt: { type: Date, required: true },
  },
  {
    versionKey: false,
  },
);

userSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
userSessionSchema.index({ userId: 1 });

export type AnonymousSessionDocument = InferSchemaType<
  typeof anonymousSessionSchema
>;
export type UserSessionDocument = InferSchemaType<typeof userSessionSchema> & {
  userId: Types.ObjectId;
};

export const AnonymousSessionModel = model(
  "AnonymousSession",
  anonymousSessionSchema,
);
export const UserSessionModel = model("UserSession", userSessionSchema);
