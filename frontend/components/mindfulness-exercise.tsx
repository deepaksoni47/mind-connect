"use client";

import { useState, useEffect } from "react";
import { X, Sparkles } from "lucide-react";

interface MindfulnessExerciseProps {
  onClose: () => void;
}

type Phase = "intro" | "active" | "complete";

const PROMPTS = [
  {
    emoji: "🌬️",
    title: "Notice your breath",
    instruction:
      "Simply observe your breathing. Don't try to change it — just notice the air coming in... and going out.",
    duration: 30,
  },
  {
    emoji: "🌿",
    title: "Feel your body",
    instruction:
      "Bring attention to where your body is touching the chair or floor. Notice the weight, the warmth, the contact.",
    duration: 30,
  },
  {
    emoji: "👁️",
    title: "Soften your gaze",
    instruction:
      "Let your eyes rest on one spot. Notice the colors and shapes around you without labeling them — just pure seeing.",
    duration: 30,
  },
  {
    emoji: "👂",
    title: "Open to sounds",
    instruction:
      "Expand your awareness to sounds — near and far. No need to judge them. Just let them wash over you like waves.",
    duration: 30,
  },
  {
    emoji: "💛",
    title: "Rest in stillness",
    instruction:
      "You've arrived here, in this moment. There's nothing to fix or change. Just be. This is enough.",
    duration: 30,
  },
];

export function MindfulnessExercise({ onClose }: MindfulnessExerciseProps) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [promptIndex, setPromptIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(PROMPTS[0].duration);

  const currentPrompt = PROMPTS[promptIndex];
  const progress = ((currentPrompt.duration - secondsLeft) / currentPrompt.duration) * 100;

  useEffect(() => {
    if (phase !== "active") return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          const nextIndex = promptIndex + 1;
          if (nextIndex >= PROMPTS.length) {
            setPhase("complete");
          } else {
            setPromptIndex(nextIndex);
            setSecondsLeft(PROMPTS[nextIndex].duration);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, promptIndex]);

  const handleStart = () => {
    setPhase("active");
    setPromptIndex(0);
    setSecondsLeft(PROMPTS[0].duration);
  };

  const handleSkip = () => {
    const nextIndex = promptIndex + 1;
    if (nextIndex >= PROMPTS.length) {
      setPhase("complete");
    } else {
      setPromptIndex(nextIndex);
      setSecondsLeft(PROMPTS[nextIndex].duration);
    }
  };

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      {/* Soft background shapes */}
      <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-accent/10 blur-2xl" />
      <div className="absolute -bottom-32 -right-20 w-80 h-80 rounded-full bg-primary/10 blur-2xl" />

      {/* Header */}
      <div className="px-4 md:px-6 lg:px-8 pt-8 pb-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-accent/15">
            <Sparkles size={20} className="text-accent" />
          </div>
          <h1 className="text-xl font-semibold text-foreground">Mindfulness</h1>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-card border border-border hover:bg-muted transition-colors"
          aria-label="Close"
        >
          <X size={22} className="text-foreground" />
        </button>
      </div>

      {/* Progress bar — only during active */}
      {phase === "active" && (
        <div className="px-4 md:px-6 lg:px-8 pb-4 relative z-10">
          <div className="max-w-3xl mx-auto">
            <div className="flex gap-2">
              {PROMPTS.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 flex-1 rounded-full transition-colors ${
                    idx < promptIndex
                      ? "bg-accent"
                      : idx === promptIndex
                        ? "bg-accent/50"
                        : "bg-muted"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-28 relative z-10">
        {phase === "intro" && (
          <div className="w-full max-w-3xl flex flex-col items-center gap-8 text-center">
            <div className="w-24 h-24 rounded-full bg-accent/15 flex items-center justify-center">
              <Sparkles size={40} className="text-accent" />
            </div>
            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl font-semibold text-foreground">
                Mindfulness Practice
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl">
                A short 5-step mindfulness session to bring you back to the
                present moment. Each step lasts 30 seconds. Find a comfortable
                position and let's begin.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 w-full max-w-2xl pt-4">
              {PROMPTS.map((step, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-card border border-border text-center"
                >
                  <div className="text-2xl mb-1">{step.emoji}</div>
                  <div className="text-xs font-medium text-foreground leading-tight">
                    {step.title}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {phase === "active" && (
          <div className="w-full max-w-3xl flex flex-col items-center gap-8 text-center animate-in fade-in duration-500">
            <div className="text-7xl animate-pulse">{currentPrompt.emoji}</div>

            {/* Timer ring */}
            <div className="relative w-32 h-32">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  stroke="currentColor"
                  className="text-muted"
                  strokeWidth="8"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  stroke="currentColor"
                  className="text-accent transition-all duration-1000"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 54}`}
                  strokeDashoffset={`${2 * Math.PI * 54 * (1 - progress / 100)}`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-semibold text-foreground">{secondsLeft}s</span>
              </div>
            </div>

            <div className="space-y-3 max-w-xl">
              <h2 className="text-2xl md:text-3xl font-semibold text-foreground">
                {currentPrompt.title}
              </h2>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                {currentPrompt.instruction}
              </p>
              <p className="text-sm text-muted-foreground">
                Step {promptIndex + 1} of {PROMPTS.length}
              </p>
            </div>
          </div>
        )}

        {phase === "complete" && (
          <div className="w-full max-w-3xl flex flex-col items-center gap-8 text-center">
            <div className="w-24 h-24 rounded-full bg-accent/15 flex items-center justify-center">
              <span className="text-5xl">🌟</span>
            </div>
            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl font-semibold text-foreground">
                Well done!
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl">
                You completed a full mindfulness session. Carry this calm and
                presence with you. You can return anytime you need to reconnect
                with the now.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action */}
      <div className="px-4 md:px-6 lg:px-8 pb-8 relative z-10">
        <div className="max-w-md mx-auto space-y-3">
          {phase === "intro" && (
            <button
              onClick={handleStart}
              className="w-full py-4 px-6 rounded-full bg-accent text-accent-foreground font-semibold text-lg hover:opacity-90 transition-opacity shadow-md"
            >
              Begin Session
            </button>
          )}

          {phase === "active" && (
            <button
              onClick={handleSkip}
              className="w-full py-4 px-6 rounded-full bg-muted text-foreground font-semibold text-lg hover:bg-muted/80 transition-colors"
            >
              Skip to Next
            </button>
          )}

          {phase === "complete" && (
            <div className="space-y-3">
              <button
                onClick={handleStart}
                className="w-full py-4 px-6 rounded-full bg-accent text-accent-foreground font-semibold text-lg hover:opacity-90 transition-opacity shadow-md"
              >
                Practice Again
              </button>
              <button
                onClick={onClose}
                className="w-full py-4 px-6 rounded-full bg-muted text-foreground font-semibold text-lg hover:bg-muted/80 transition-colors"
              >
                Finish
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
