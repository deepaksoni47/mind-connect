"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Clock,
  FileText,
  Loader2,
  CheckCircle,
  UserCheck,
} from "lucide-react";
import { counselorService } from "@/services/counselorService";

interface CounselorBookingProps {
  onBack: () => void;
}

const daysOfWeek = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const timeSlots = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
];

export function CounselorBooking({ onBack }: CounselorBookingProps) {
  const [preferredDay, setPreferredDay] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [concerns, setConcerns] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState<{
    bookingId: string;
    status: string;
  } | null>(null);

  const canSubmit = preferredDay && preferredTime && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const token = localStorage.getItem("mc_session_token") || undefined;
      const result = await counselorService.requestBooking(
        {
          preferredDay,
          preferredTime,
          concerns: concerns.trim() || undefined,
        },
        { token },
      );
      setBookingResult(result);
    } catch (error) {
      console.error("Booking failed:", error);
      alert("Failed to submit booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Success view
  if (bookingResult) {
    return (
      <div className="min-h-screen flex flex-col bg-background pb-24 lg:pb-12">
        <div className="px-4 md:px-6 lg:px-8 pt-8 pb-6">
          <button
            onClick={onBack}
            className="p-2 rounded-full bg-card border border-border hover:bg-muted transition-colors mb-4"
            aria-label="Go back"
          >
            <ArrowLeft size={22} className="text-foreground" />
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-4 md:px-6 lg:px-8 pb-24">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <CheckCircle size={40} className="text-primary" />
          </div>
          <h2 className="text-2xl font-semibold text-foreground mb-2">
            Booking Submitted
          </h2>
          <p className="text-muted-foreground text-center max-w-md mb-6">
            Your counselor booking request has been submitted. You'll be
            notified once it's confirmed.
          </p>

          <div className="w-full max-w-md p-6 rounded-2xl bg-card border border-border shadow-sm space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Status</span>
              <span className="text-sm font-semibold text-primary capitalize">
                {bookingResult.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">
                Preferred Day
              </span>
              <span className="text-sm font-semibold text-foreground">
                {preferredDay}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">
                Preferred Time
              </span>
              <span className="text-sm font-semibold text-foreground">
                {preferredTime}
              </span>
            </div>
          </div>

          <button
            onClick={onBack}
            className="mt-8 px-8 py-3 rounded-full bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background pb-24 lg:pb-12">
      {/* Header */}
      <div className="px-4 md:px-6 lg:px-8 pt-8 md:pt-12 pb-8 border-b border-border bg-muted/40">
        <div className="max-w-5xl mx-auto">
          <button
            onClick={onBack}
            className="p-2 rounded-full bg-card border border-border hover:bg-muted transition-colors mb-6"
            aria-label="Go back"
          >
            <ArrowLeft size={22} className="text-foreground" />
          </button>

          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 rounded-full bg-primary/10">
              <UserCheck size={22} className="text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-semibold text-foreground">
              Book a Counselor
            </h1>
          </div>
          <p className="text-muted-foreground">
            Schedule a session with a professional counselor
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 lg:px-8 py-8">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Preferred Day */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Calendar size={18} className="text-primary" />
                <h3 className="font-semibold text-foreground">Preferred Day</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {daysOfWeek.map((day) => (
                  <button
                    key={day}
                    onClick={() => setPreferredDay(day)}
                    className={`px-4 py-2 rounded-full font-medium transition-all text-sm ${
                      preferredDay === day
                        ? "bg-primary/20 text-foreground shadow-sm"
                        : "bg-card border border-border text-muted-foreground hover:border-primary/40"
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            {/* Preferred Time */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Clock size={18} className="text-secondary" />
                <h3 className="font-semibold text-foreground">
                  Preferred Time
                </h3>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {timeSlots.map((time) => (
                  <button
                    key={time}
                    onClick={() => setPreferredTime(time)}
                    className={`py-3 rounded-xl font-medium transition-all text-sm ${
                      preferredTime === time
                        ? "bg-secondary/20 text-foreground shadow-sm"
                        : "bg-card border border-border text-muted-foreground hover:border-secondary/40"
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Concerns */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FileText size={18} className="text-accent" />
              <h3 className="font-semibold text-foreground">
                What's on your mind?{" "}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </h3>
            </div>
            <textarea
              value={concerns}
              onChange={(e) => setConcerns(e.target.value)}
              placeholder="Share anything you'd like the counselor to know..."
              className="w-full h-36 p-4 rounded-2xl bg-card border border-border text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
            />
          </div>

          {/* Privacy Note */}
          <div className="p-5 rounded-2xl bg-primary/8 border border-border">
            <p className="text-sm text-foreground leading-relaxed">
              <strong>Your information is kept confidential.</strong> Only the
              assigned counselor will see your booking details.
            </p>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="w-full py-4 px-6 rounded-full bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 shadow-md hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Calendar size={20} />
                  Request Booking
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
