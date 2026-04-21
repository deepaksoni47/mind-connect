import { Types } from "mongoose";
import { CounselorAvailabilityModel } from "./availability.model";
import { type WeeklySchedule, getTimeParts } from "./availability.validator";
import { recordAuditEvent } from "../../shared/observability";

export type AvailabilityResult = {
  weeklySchedule: WeeklySchedule;
  timezone: string;
};

export const counselorAvailabilityService = {
  async upsertAvailability(
    counselorId: string,
    weeklySchedule: WeeklySchedule,
    timezone: string,
  ): Promise<void> {
    const counselorObjectId = new Types.ObjectId(counselorId);

    const availability = await CounselorAvailabilityModel.findOneAndUpdate(
      { counselorId: counselorObjectId },
      {
        $set: {
          counselorId: counselorObjectId,
          weeklySchedule,
          timezone,
          updatedAt: new Date(),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).exec();

    await recordAuditEvent({
      eventType: "counselor_availability_update",
      entityType: "counselor_availability",
      entityId: availability._id.toString(),
      performedBy: counselorId,
      metadata: { timezone },
    });
  },

  async getAvailability(
    counselorId: string,
  ): Promise<AvailabilityResult | null> {
    const availability = await CounselorAvailabilityModel.findOne({
      counselorId,
    })
      .select({ weeklySchedule: 1, timezone: 1 })
      .lean<{ weeklySchedule: WeeklySchedule; timezone: string }>()
      .exec();

    if (!availability) {
      return null;
    }

    return {
      weeklySchedule: availability.weeklySchedule,
      timezone: availability.timezone,
    };
  },

  async isCounselorAvailable(
    counselorId: string,
    datetime: Date,
  ): Promise<boolean> {
    const availability = await this.getAvailability(counselorId);
    if (!availability) {
      return false;
    }

    const { dayKey, minutes } = getTimeParts(datetime, availability.timezone);
    const ranges = availability.weeklySchedule[dayKey] ?? [];

    return ranges.some((range) => {
      const [startHour, startMinute] = range.start.split(":").map(Number);
      const [endHour, endMinute] = range.end.split(":").map(Number);
      const start = startHour * 60 + startMinute;
      const end = endHour * 60 + endMinute;
      return minutes >= start && minutes < end;
    });
  },

  async findAvailableCounselors(
    preferredDay: string,
    preferredTime: string,
  ): Promise<string[]> {
    const dayKey = preferredDay.toLowerCase() as keyof WeeklySchedule;
    if (!dayKey) return [];
    const timeParts = preferredTime.split(":");
    if (timeParts.length !== 2) return [];

    const reqHour = Number(timeParts[0]);
    const reqMinute = Number(timeParts[1]);
    if (isNaN(reqHour) || isNaN(reqMinute)) return [];

    const reqMinutes = reqHour * 60 + reqMinute;

    const allAvailabilities = await CounselorAvailabilityModel.find({})
      .lean()
      .exec();

    const availableCounselors = allAvailabilities.filter((doc) => {
      const schedule = doc.weeklySchedule as any;
      const ranges = schedule[dayKey] || [];
      return ranges.some((range: any) => {
        const [startHour, startMinute] = range.start.split(":").map(Number);
        const [endHour, endMinute] = range.end.split(":").map(Number);
        const start = startHour * 60 + startMinute;
        const end = endHour * 60 + endMinute;

        // Assume default 1 hour duration
        return reqMinutes >= start && reqMinutes + 60 <= end;
      });
    });

    return availableCounselors.map((doc) => doc.counselorId.toString());
  },
};
