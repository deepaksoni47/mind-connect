"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { counselorService } from "@/services/counselorService";
import { CounselorEscalation } from "@/services/types";
import { formatDistanceToNow } from "date-fns";

export default function EscalationsPage() {
  const router = useRouter();
  const [escalations, setEscalations] = useState<CounselorEscalation[]>([]);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchEscalations = async () => {
      try {
        const response = await counselorService.getPendingEscalations();
        setEscalations(response.cases);
      } catch (error) {
        console.error("Failed to load escalations", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEscalations();
    // Poll every 10 seconds?
    const interval = setInterval(fetchEscalations, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleAccept = async (chatId: string) => {
    setAcceptingId(chatId);
    try {
      await counselorService.acceptEscalation(chatId);
      // Redirect to session page
      router.push(`/counselor/sessions/${chatId}`);
    } catch (error) {
      console.error("Failed to accept escalation", error);
      alert(
        "Failed to accept case. It may have been picked up by another counselor.",
      );
      // Refresh list
      const response = await counselorService.getPendingEscalations();
      setEscalations(response.cases);
    } finally {
      setAcceptingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">
          Pending Escalations
        </h1>
        <p className="text-muted-foreground mt-2">
          High-priority cases requiring immediate attention.
        </p>
      </header>

      {escalations.length === 0 ? (
        <div className="bg-card rounded-2xl shadow-sm border border-border p-12 text-center">
          <div className="w-20 h-20 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-10 h-10 text-secondary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">All Clear</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            There are no pending escalations at this time.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {escalations.map((escalation) => (
            <div
              key={escalation.chatId}
              className="bg-card rounded-xl shadow-sm border border-border p-6 flex flex-col md:flex-row items-start md:items-center justify-between hover:shadow-md transition-shadow"
            >
              <div className="flex-1 mb-4 md:mb-0">
                <div className="flex items-center gap-3 mb-2">
                  <span className="bg-destructive/10 text-destructive text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                    Risk Level {escalation.riskLevel}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(escalation.escalatedAt), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
                <div className="flex items-center text-foreground">
                  <span className="font-mono bg-muted px-2 py-0.5 rounded text-sm mr-2">
                    {escalation.chatId.slice(0, 8)}...
                  </span>
                  <span>requiring intervention</span>
                </div>
              </div>

              <button
                onClick={() => handleAccept(escalation.chatId)}
                disabled={!!acceptingId}
                className="bg-destructive hover:opacity-90 text-destructive-foreground px-6 py-3 rounded-lg font-medium shadow-sm transition-opacity flex items-center disabled:opacity-50 disabled:cursor-not-allowed w-full md:w-auto justify-center"
              >
                {acceptingId === escalation.chatId ? (
                  <>Processing...</>
                ) : (
                  <>Accept Case &rarr;</>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
