"use client";

import { useEffect, useState } from "react";
import { counselorService } from "@/services/counselorService";
import { CounselorAvailability } from "@/services/types";

const DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

export default function AvailabilityPage() {
  const [schedule, setSchedule] = useState<
    CounselorAvailability["weeklySchedule"]
  >({
    monday: [],
    tuesday: [],
    wednesday: [],
    thursday: [],
    friday: [],
    saturday: [],
    sunday: [],
  });
  const [timezone, setTimezone] = useState("UTC");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        const data = await counselorService.getAvailability();
        if (data && data.weeklySchedule) {
          setSchedule(data.weeklySchedule);
          setTimezone(
            data.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
          );
        } else {
          // Default to empty schedule and local timezone
          setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
        }
      } catch (error) {
        console.error("Failed to load availability", error);
        setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
      } finally {
        setLoading(false);
      }
    };

    fetchAvailability();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSuccess(false);
    try {
      await counselorService.setAvailability({
        weeklySchedule: schedule,
        timezone,
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error("Failed to save availability", error);
    } finally {
      setSaving(false);
    }
  };

  const addSlot = (day: string) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: [...(prev[day] || []), { start: "09:00", end: "17:00" }],
    }));
  };

  const removeSlot = (day: string, index: number) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: prev[day].filter((_, i) => i !== index),
    }));
  };

  const updateSlot = (
    day: string,
    index: number,
    field: "start" | "end",
    value: string,
  ) => {
    setSchedule((prev) => {
      const daySlots = [...prev[day]];
      daySlots[index] = { ...daySlots[index], [field]: value };
      return { ...prev, [day]: daySlots };
    });
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-muted-foreground">
        Loading schedule...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-12">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Availability Settings
          </h1>
          <p className="text-muted-foreground mt-2">
            Define your weekly working hours.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-primary hover:opacity-90 text-primary-foreground px-6 py-2 rounded-lg font-medium transition-opacity shadow-sm disabled:opacity-70 flex items-center"
        >
          {saving && (
            <svg
              className="animate-spin -ml-1 mr-2 h-4 w-4 text-primary-foreground"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
          )}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </header>

      {success && (
        <div className="mb-6 bg-secondary/10 text-secondary p-4 rounded-lg border border-secondary/20 flex items-center animate-fade-in">
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
          Schedule updated successfully.
        </div>
      )}

      <div className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden mb-6">
        <div className="p-6 border-b border-border">
          <label className="block text-sm font-medium text-foreground mb-2">
            Timezone
          </label>
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="w-full max-w-xs px-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary bg-muted text-foreground"
          >
            {/* Simplified timezone list */}
            <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
            <option value="UTC">UTC</option>
            <option value="America/New_York">America/New_York (EST)</option>
            <option value="Europe/London">Europe/London (GMT)</option>
          </select>
          <p className="text-xs text-muted-foreground mt-1">
            All times are in your selected timezone.
          </p>
        </div>

        <div className="divide-y divide-border">
          {DAYS.map((day) => (
            <div
              key={day}
              className="p-6 flex flex-col md:flex-row md:items-start group hover:bg-muted/50 transition-colors"
            >
              <div className="w-32 pt-2 mb-4 md:mb-0">
                <span className="capitalize font-medium text-foreground">
                  {day}
                </span>
              </div>

              <div className="flex-1 space-y-3">
                {(!schedule[day] || schedule[day].length === 0) && (
                  <p className="text-sm text-muted-foreground py-2 italic">
                    Unavailable
                  </p>
                )}

                {schedule[day]?.map((slot, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <input
                      type="time"
                      value={slot.start}
                      onChange={(e) =>
                        updateSlot(day, index, "start", e.target.value)
                      }
                      className="px-3 py-2 rounded border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm bg-muted text-foreground"
                    />
                    <span className="text-muted-foreground">-</span>
                    <input
                      type="time"
                      value={slot.end}
                      onChange={(e) =>
                        updateSlot(day, index, "end", e.target.value)
                      }
                      className="px-3 py-2 rounded border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm bg-muted text-foreground"
                    />
                    <button
                      onClick={() => removeSlot(day, index)}
                      className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full transition-colors"
                      title="Remove slot"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                ))}

                <button
                  onClick={() => addSlot(day)}
                  className="text-sm text-primary hover:text-primary font-medium py-1 flex items-center mt-2 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <svg
                    className="w-4 h-4 mr-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  Add time slot
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
