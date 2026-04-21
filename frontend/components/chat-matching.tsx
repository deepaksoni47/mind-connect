"use client";

import { useState, useEffect } from "react";
import { X, Heart } from "lucide-react";

interface ChatMatchingProps {
  onMatch: () => void;
  onCancel: () => void;
  mode: "peer" | "ai";
}

export function ChatMatching({ onMatch, onCancel, mode }: ChatMatchingProps) {
  const [dots, setDots] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
    }, 500);

    return () => {
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      {/* Soft background shapes */}
      <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-primary/10 blur-2xl" />
      <div className="absolute -bottom-32 -right-20 w-80 h-80 rounded-full bg-accent/10 blur-2xl" />

      {/* Header */}
      <div className="px-4 md:px-6 lg:px-8 pt-8 pb-6 flex items-center justify-end relative z-10">
        <button
          onClick={onCancel}
          className="p-2 rounded-full bg-card border border-border hover:bg-muted transition-colors"
          aria-label="Cancel"
        >
          <X size={22} className="text-foreground" />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-28 relative z-10">
        <div className="w-full max-w-3xl flex flex-col items-center gap-10">
          {/* Animated Circles */}
          <div className="relative w-40 h-40">
            <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
            <div className="absolute inset-0 rounded-full bg-primary/15 flex items-center justify-center">
              <Heart size={48} className="text-primary" />
            </div>
          </div>

          {/* Text */}
          <div className="text-center space-y-4 max-w-xl">
            <p className="text-sm uppercase tracking-wide text-muted-foreground">
              {mode === "peer" ? "Peer Support" : "AI Support"}
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold text-foreground">
              {mode === "peer"
                ? "Finding someone who understands"
                : "Connecting to AI Support"}
              {dots}
            </h2>
            <p className="text-lg text-muted-foreground">
              {mode === "peer"
                ? "We're matching you with a peer who can relate to what you're going through"
                : "Our AI listener is getting ready to support you"}
            </p>
          </div>

          {/* Safety Reminder */}
          <div className="p-5 rounded-2xl bg-card border border-border max-w-xl">
            <p className="text-sm text-muted-foreground text-center">
              Remember: You're anonymous. Share only what feels comfortable.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Action */}
      <div className="px-4 md:px-6 lg:px-8 pb-8 relative z-10">
        <div className="max-w-md mx-auto">
          <button
            onClick={onCancel}
            className="w-full py-4 px-6 rounded-full bg-muted text-foreground font-semibold text-lg hover:bg-muted/80 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
