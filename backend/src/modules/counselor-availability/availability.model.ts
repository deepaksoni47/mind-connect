import { Schema, model, models, type InferSchemaType } from "mongoose";

const timeRangeSchema = new Schema(
  {
    start: { type: String, required: true },
    end: { type: String, required: true },
  },
  { _id: false },
);

const weeklyScheduleSchema = new Schema(
  {
    monday: { type: [timeRangeSchema], default: [] },
    tuesday: { type: [timeRangeSchema], default: [] },
    wednesday: { type: [timeRangeSchema], default: [] },
    thursday: { type: [timeRangeSchema], default: [] },
    friday: { type: [timeRangeSchema], default: [] },
    saturday: { type: [timeRangeSchema], default: [] },
    sunday: { type: [timeRangeSchema], default: [] },
  },
  { _id: false },
);

const counselorAvailabilitySchema = new Schema(
  {
    counselorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    weeklySchedule: { type: weeklyScheduleSchema, required: true },
    timezone: { type: String, required: true },
    updatedAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);



export type CounselorAvailabilityDocument = InferSchemaType<
  typeof counselorAvailabilitySchema
>;

export const CounselorAvailabilityModel =
  models.CounselorAvailability ||
  model("CounselorAvailability", counselorAvailabilitySchema);
