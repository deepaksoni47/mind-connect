"use client";

import { useState } from "react";
import { counselorService } from "@/services/counselorService";

interface CrisisToolsProps {
  sessionId: string;
}

export default function CrisisTools({ sessionId }: CrisisToolsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [triggering, setTriggering] = useState<string | null>(null);

  const tools = [
    {
      id: "resource_push",
      label: "Push Safety Resources",
      description: "Send regional crisis helplines to the user immediately.",
      icon: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
      color: "text-primary bg-primary/10 hover:bg-primary/15",
    },
    {
      id: "safety_message",
      label: "Send Safety Message",
      description: "Automated message prioritizing user safety.",
      icon: "M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z",
      color: "text-secondary bg-secondary/10 hover:bg-secondary/15",
    },
    {
      id: "alert_supervisor",
      label: "Alert Supervisor",
      description: "Request immediate supervisor intervention.",
      icon: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9",
      color: "text-accent bg-accent/10 hover:bg-accent/15",
    },
    {
      id: "freeze_chat",
      label: "Freeze Chat",
      description: "Prevent further messages if safety is compromised.",
      icon: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",
      color: "text-destructive bg-destructive/10 hover:bg-destructive/15",
    },
  ];

  const handleTrigger = async (toolId: string) => {
    if (
      !confirm(
        `Are you sure you want to trigger: ${tools.find((t) => t.id === toolId)?.label}?`,
      )
    )
      return;

    setTriggering(toolId);
    try {
      await counselorService.triggerCrisisTool({
        chatId: sessionId,
        actionType: toolId as any,
      });
      alert("Crisis tool triggered successfully.");
      setIsOpen(false);
    } catch (error) {
      console.error("Failed to trigger tool", error);
      alert("Failed to trigger tool.");
    } finally {
      setTriggering(null);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2.5 bg-destructive/10 text-destructive rounded-xl hover:bg-destructive/15 transition-colors font-medium flex items-center"
      >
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
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
        Crisis Tools
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          ></div>
          <div className="absolute right-0 mt-3 w-96 max-w-[90vw] bg-card rounded-2xl shadow-xl border border-border z-20 overflow-hidden">
            <div className="bg-muted/40 px-5 py-4 border-b border-border">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-foreground">
                  Crisis Intervention
                </h3>
                <span className="text-xs text-muted-foreground">
                  Counselor tools
                </span>
              </div>
            </div>
            <div className="p-3 space-y-2">
              {tools.map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => handleTrigger(tool.id)}
                  disabled={!!triggering}
                  className={`w-full text-left p-4 rounded-xl flex items-start transition-colors ${tool.color} ${triggering ? "opacity-50" : ""}`}
                >
                  <div className="mt-0.5 mr-3 flex-shrink-0">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d={tool.icon}
                      />
                    </svg>
                  </div>
                  <div>
                    <div className="font-medium text-sm text-foreground">
                      {tool.label}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {tool.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
