import { z } from "zod";

export type TimeRange = {
  start: string;
  end: string;
};

export type WeeklySchedule = {
  monday: TimeRange[];
  tuesday: TimeRange[];
  wednesday: TimeRange[];
  thursday: TimeRange[];
  friday: TimeRange[];
  saturday: TimeRange[];
  sunday: TimeRange[];
};

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

const timeRangeSchema = z.object({
  start: z.string().regex(TIME_REGEX),
  end: z.string().regex(TIME_REGEX),
});

const weeklyScheduleSchema = z
  .object({
    monday: z.array(timeRangeSchema).default([]),
    tuesday: z.array(timeRangeSchema).default([]),
    wednesday: z.array(timeRangeSchema).default([]),
    thursday: z.array(timeRangeSchema).default([]),
    friday: z.array(timeRangeSchema).default([]),
    saturday: z.array(timeRangeSchema).default([]),
    sunday: z.array(timeRangeSchema).default([]),
  })
  .partial();

export const availabilityPayloadSchema = z.object({
  weeklySchedule: weeklyScheduleSchema,
  timezone: z.string().min(1),
});

const DAYS: Array<keyof WeeklySchedule> = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

export function normalizeWeeklySchedule(
  schedule: Partial<WeeklySchedule>,
): WeeklySchedule {
  return DAYS.reduce((acc, day) => {
    acc[day] = schedule[day] ?? [];
    return acc;
  }, {} as WeeklySchedule);
}

function parseTimeToMinutes(value: string): number {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

export function validateWeeklySchedule(schedule: WeeklySchedule): void {
  for (const day of DAYS) {
    // Enforce non-overlapping, forward-only ranges per day.
    const ranges = schedule[day]
      .map((range) => ({
        start: parseTimeToMinutes(range.start),
        end: parseTimeToMinutes(range.end),
      }))
      .sort((a, b) => a.start - b.start);

    for (const range of ranges) {
      if (range.start >= range.end) {
        throw new Error("Invalid time range");
      }
    }

    for (let i = 1; i < ranges.length; i += 1) {
      if (ranges[i].start < ranges[i - 1].end) {
        throw new Error("Overlapping time ranges");
      }
    }
  }
}

export function validateTimeZone(timezone: string): void {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone }).format(new Date());
  } catch {
    throw new Error("Invalid timezone");
  }
}

export function getTimeParts(date: Date, timezone: string) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const weekday = parts.find((part) => part.type === "weekday")?.value ?? "";
  const hour = parts.find((part) => part.type === "hour")?.value ?? "00";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";

  return {
    dayKey: weekday.toLowerCase() as keyof WeeklySchedule,
    minutes: parseTimeToMinutes(`${hour}:${minute}`),
  };
}
