import { Schema, model, type InferSchemaType } from "mongoose";

export type UserRole = "user" | "peer" | "counselor" | "admin";

const userSchema = new Schema(
  {
    username: { type: String, required: true, trim: true },
    anonymousId: { type: String, required: true, unique: true },
    name: { type: String, trim: true },
    email: { type: String, lowercase: true, trim: true, default: undefined },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["user", "peer", "counselor", "admin"],
      required: true,
    },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

userSchema.index({ username: 1 }, { unique: true });
userSchema.index({ email: 1 }, { unique: true, sparse: true });

export type UserDocument = InferSchemaType<typeof userSchema>;

export const UserModel = model("User", userSchema);
