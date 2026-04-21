"use client";

import { useEffect, useState } from "react";
import { counselorService } from "@/services/counselorService";
import { CounselorDashboardSummary } from "@/services/types";
import Link from "next/link";

export default function CounselorDashboard() {
  const [summary, setSummary] = useState<CounselorDashboardSummary | null>(
    null,
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const data = await counselorService.getDashboardSummary();
        setSummary(data);
      } catch (error) {
        console.error("Failed to fetch dashboard summary", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">
          Counselor Dashboard
        </h1>
        <p className="text-muted-foreground mt-2">
          Welcome back. Here's your daily overview.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Upcoming Sessions Card */}
        <div className="bg-card p-6 rounded-2xl shadow-sm border border-border hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-muted-foreground font-medium">
              Upcoming Sessions
            </h3>
            <span className="p-2 bg-primary/10 text-primary rounded-lg">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </span>
          </div>
          <div className="flex items-baseline">
            <span className="text-4xl font-bold text-foreground">
              {summary?.upcomingSessions || 0}
            </span>
            <span className="ml-2 text-sm text-muted-foreground">today</span>
          </div>
          <Link
            href="/counselor/sessions/upcoming"
            className="mt-4 block text-sm text-primary hover:opacity-80 font-medium"
          >
            View schedule &rarr;
          </Link>
        </div>

        {/* Pending Escalations Card */}
        <div className="bg-card p-6 rounded-2xl shadow-sm border border-border hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-muted-foreground font-medium">
              Pending Escalations
            </h3>
            <span className="p-2 bg-destructive/10 text-destructive rounded-lg">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </span>
          </div>
          <div className="flex items-baseline">
            <span className="text-4xl font-bold text-foreground">
              {summary?.pendingEscalations || 0}
            </span>
            <span className="ml-2 text-sm text-muted-foreground">active</span>
          </div>
          <Link
            href="/counselor/escalations"
            className="mt-4 block text-sm text-destructive hover:opacity-80 font-medium"
          >
            Review cases &rarr;
          </Link>
        </div>

        {/* Availability Status */}
        <div className="bg-card p-6 rounded-2xl shadow-sm border border-border hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-muted-foreground font-medium">Availability</h3>
            <span className="p-2 bg-secondary/10 text-secondary rounded-lg">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </span>
          </div>
          <div className="flex items-baseline">
            <span className="text-lg font-semibold text-secondary bg-secondary/10 px-3 py-1 rounded-full">
              Configured
            </span>
          </div>
          <Link
            href="/counselor/availability"
            className="mt-6 block text-sm text-secondary hover:opacity-80 font-medium"
          >
            Update schedule &rarr;
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-card rounded-2xl shadow-sm border border-border p-6">
          <h2 className="text-xl font-bold text-foreground mb-4">
            Today's Schedule
          </h2>
          <div className="text-center py-12 text-muted-foreground">
            <svg
              className="w-16 h-16 mx-auto mb-4 text-muted opacity-50"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <p>No sessions scheduled for today yet.</p>
            <Link
              href="/counselor/availability"
              className="text-primary hover:opacity-80 mt-2 inline-block"
            >
              Manage Availability
            </Link>
          </div>
        </div>

        <div className="bg-gradient-to-br from-primary/80 to-secondary/80 rounded-2xl shadow-lg p-6 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20 blur-2xl" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full -ml-16 -mb-16 blur-2xl" />
          <div className="relative z-10">
            <h3 className="text-xl font-bold mb-2">Need Assistance?</h3>
            <p className="text-white/80 mb-6">
              Access supervisor support or review clinical guidelines.
            </p>
            <button className="bg-white text-primary px-6 py-2 rounded-lg font-semibold hover:opacity-90 transition-opacity w-full">
              Supervisor Chat
            </button>
            <button className="mt-3 bg-white/20 text-white px-6 py-2 rounded-lg font-semibold hover:bg-white/30 transition-all w-full border border-white/20">
              Clinical Guidelines
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
