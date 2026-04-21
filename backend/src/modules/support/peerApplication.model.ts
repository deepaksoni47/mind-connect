import { Schema, model, Document, Types } from "mongoose";

export interface IPeerApplication extends Document {
  userId: Types.ObjectId;
  
  // Basic Identity
  fullName: string;
  email: string;
  phoneNumber: string;
  age?: number;
  gender?: string;
  country?: string;
  timezone?: string;

  // Motivation & Intent
  motivation: string;
  supportExperience: string;
  listenerQualities: string;
  hopelessnessResponse: string;

  // Experience & Background
  personalHistory?: string;
  therapyHistory?: string;
  volunteerExperience?: string;
  formalTraining?: string;
  languages: string[];

  // Availability & Preferences
  availableDays: string[];
  availableTimeSlots: string[];
  preferredMode: "chat" | "voice" | "text" | "any";
  preferredTopics: string[];

  // Safety & Crisis handling
  safetyAgreements: Record<string, boolean>;
  crisisQuizResponse: string;

  // Admin / Triage
  status: "pending" | "approved" | "rejected";
  riskScore: number;
  trustLevel: number;
  warningsCount: number;
  reviewedBy?: Types.ObjectId;
  reviewNotes?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

const peerApplicationSchema = new Schema<IPeerApplication>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phoneNumber: { type: String, required: true, trim: true },
    age: { type: Number },
    gender: { type: String },
    country: { type: String },
    timezone: { type: String },

    motivation: { type: String, required: true },
    supportExperience: { type: String, required: true },
    listenerQualities: { type: String, required: true },
    hopelessnessResponse: { type: String, required: true },

    personalHistory: { type: String },
    therapyHistory: { type: String },
    volunteerExperience: { type: String },
    formalTraining: { type: String },
    languages: { type: [String], default: [] },

    availableDays: { type: [String], default: [] },
    availableTimeSlots: { type: [String], default: [] },
    preferredMode: { 
      type: String, 
      enum: ["chat", "voice", "text", "any"], 
      default: "any" 
    },
    preferredTopics: { type: [String], default: [] },

    safetyAgreements: {
      type: Map,
      of: Boolean,
      default: {},
    },
    crisisQuizResponse: { type: String, required: true },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    riskScore: { type: Number, default: 0 },
    trustLevel: { type: Number, default: 0 },
    warningsCount: { type: Number, default: 0 },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    reviewNotes: { type: String },
  },
  {
    timestamps: true,
  }
);

export const PeerApplicationModel = model<IPeerApplication>(
  "PeerApplication",
  peerApplicationSchema
);
