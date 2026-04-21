"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import CounselorChat from "@/components/counselor-chat";
import CounselorNotes from "@/components/counselor-notes";
import CrisisTools from "@/components/counselor-crisis-tools";
import { counselorService } from "@/services/counselorService";

export default function activeSessionPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;
  const router = useRouter();

  const handleEndSession = async () => {
    if (confirm("Are you sure you want to end this session?")) {
      try {
        await counselorService.endSession(sessionId);
        router.push("/counselor/dashboard");
      } catch (error) {
        console.error("Failed to end session", error);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-8rem)]">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Active Session</h1>
          <p className="text-muted-foreground text-sm">
            Session ID: {sessionId}
          </p>
        </div>
        <div className="flex gap-3">
          <CrisisTools sessionId={sessionId} />
          <button
            onClick={handleEndSession}
            className="px-4 py-2 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 transition-colors font-medium"
          >
            End Session
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
        <div className="lg:col-span-2 h-full">
          <CounselorChat sessionId={sessionId} />
        </div>
        <div className="h-full">
          <CounselorNotes sessionId={sessionId} />
        </div>
      </div>
    </div>
  );
}
