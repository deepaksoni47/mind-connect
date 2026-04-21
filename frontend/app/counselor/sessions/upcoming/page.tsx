"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { counselorService } from "@/services/counselorService";
import { CounselorSession } from "@/services/types";
import { format } from "date-fns";

export default function UpcomingSessionsPage() {
  const [sessions, setSessions] = useState<CounselorSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const response = await counselorService.getUpcomingSessions();
        setSessions(response.sessions);
      } catch (error) {
        console.error("Failed to load sessions", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Upcoming Sessions
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage your scheduled appointments
          </p>
        </div>
        <Link
          href="/counselor/availability"
          className="px-4 py-2 bg-primary/10 text-primary rounded-lg font-medium hover:bg-primary/20 transition-colors"
        >
          Manage Availability
        </Link>
      </header>

      {sessions.length === 0 ? (
        <div className="bg-card rounded-2xl shadow-sm border border-border p-12 text-center">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-10 h-10 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">
            No Upcoming Sessions
          </h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            You don't have any sessions scheduled at the moment. When users book
            a slot, they will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted border-b border-border">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Client
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sessions.map((session) => (
                  <tr
                    key={session.sessionId}
                    className="hover:bg-muted/50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white font-bold text-sm">
                          {session.clientName
                            ? session.clientName.charAt(0)
                            : "A"}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-foreground">
                            {session.clientName || "Anonymous Client"}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            ID: {session.sessionId.slice(0, 8)}...
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-foreground">
                        {format(new Date(session.scheduledAt), "MMM d, yyyy")}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {format(new Date(session.scheduledAt), "h:mm a")}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full
                        ${
                          session.status === "scheduled"
                            ? "bg-primary/10 text-primary"
                            : session.status === "started"
                              ? "bg-secondary/10 text-secondary"
                              : session.status === "cancelled"
                                ? "bg-destructive/10 text-destructive"
                                : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {session.status.charAt(0).toUpperCase() +
                          session.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {session.status === "scheduled" ||
                      session.status === "started" ? (
                        <Link
                          href={`/counselor/sessions/${session.sessionId}`}
                          className="text-primary hover:text-primary bg-primary/10 hover:bg-primary/20 px-4 py-2 rounded-lg transition-colors"
                        >
                          Join Session
                        </Link>
                      ) : (
                        <span className="text-muted-foreground cursor-not-allowed">
                          View Details
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
