import { Schema, model, type InferSchemaType } from "mongoose";
import type { UserRole } from "../identity/identity.model";

export const COMMUNITY_CATEGORIES = [
  "Academic stress",
  "Anxiety",
  "Addiction",
  "Relationships",
  "Career pressure",
  "Self-esteem",
] as const;

export type CommunityCategory = (typeof COMMUNITY_CATEGORIES)[number];
export const PUBLIC_POST_AUTHOR_ROLES = [
  "anonymous",
  "user",
  "peer",
  "counselor",
] as const satisfies ReadonlyArray<"anonymous" | UserRole>;

const publicPostSchema = new Schema(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "User" },
    authorUsername: { type: String, required: true },
    authorRole: {
      type: String,
      enum: PUBLIC_POST_AUTHOR_ROLES,
      required: true,
    },
    authorOwnerId: { type: String, required: true },
    authorSessionId: { type: String, required: true },
    category: { type: String, enum: COMMUNITY_CATEGORIES, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (value: string[]) => value.length <= 10,
        message: "A post can have at most 10 tags",
      },
    },
    moderationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    moderationReason: { type: String },
    publishedAt: { type: Date },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
    versionKey: false,
  },
);

publicPostSchema.index({ category: 1 });
publicPostSchema.index({ moderationStatus: 1 });
publicPostSchema.index({ createdAt: 1 });
publicPostSchema.index({ authorOwnerId: 1 });

export type PublicPostDocument = InferSchemaType<typeof publicPostSchema>;

export const PublicPostModel = model("PublicPost", publicPostSchema);
