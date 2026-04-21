"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { X, Wind } from "lucide-react";

interface BreathingExerciseProps {
  onClose: () => void;
}

type Phase = "ready" | "inhale" | "hold" | "exhale" | "complete";

export function BreathingExercise({ onClose }: BreathingExerciseProps) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [count, setCount] = useState(0);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (phase === "ready") return;

    const durations = {
      inhale: 4000,
      hold: 7000,
      exhale: 8000,
    };

    if (phase === "complete") return;

    const phaseDuration = durations[phase as keyof typeof durations];
    const interval = 1000;
    const steps = phaseDuration / interval;

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      setCount(currentStep);

      if (currentStep >= steps) {
        clearInterval(timer);
        setCount(0);

        if (phase === "inhale") {
          setPhase("hold");
        } else if (phase === "hold") {
          setPhase("exhale");
        } else if (phase === "exhale") {
          const nextCycle = cycle + 1;
          if (nextCycle >= 3) {
            setPhase("complete");
          } else {
            setCycle(nextCycle);
            setPhase("inhale");
          }
        }
      }
    }, interval);

    return () => clearInterval(timer);
  }, [phase, cycle]);

  const startExercise = () => {
    setPhase("inhale");
    setCycle(0);
    setCount(0);
  };

  const getCircleSize = () => {
    if (phase === "ready") return "w-40 h-40";
    if (phase === "inhale") return "w-64 h-64 sm:w-80 sm:h-80";
    if (phase === "hold") return "w-64 h-64 sm:w-80 sm:h-80";
    if (phase === "exhale") return "w-40 h-40";
    return "w-40 h-40";
  };

  const getTransitionDuration = () => {
    if (phase === "inhale") return "duration-[4000ms]";
    if (phase === "hold") return "duration-[7000ms]";
    if (phase === "exhale") return "duration-[8000ms]";
    return "duration-700";
  };

  const getPhaseText = () => {
    if (phase === "ready") return "Ready to begin?";
    if (phase === "inhale") return "Breathe In";
    if (phase === "hold") return "Hold";
    if (phase === "exhale") return "Breathe Out";
    return "Well done!";
  };

  const getPhaseInstruction = () => {
    if (phase === "ready")
      return "Find a comfortable position and tap Start when ready";
    if (phase === "inhale") return "Slowly inhale through your nose";
    if (phase === "hold") return "Hold your breath gently";
    if (phase === "exhale") return "Exhale slowly through your mouth";
    return "You completed 3 breathing cycles. How do you feel?";
  };

  const getCountDisplay = () => {
    if (phase === "inhale") return count;
    if (phase === "hold") return count;
    if (phase === "exhale") return count;
    return "";
  };

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      {/* Soft background shapes */}
      <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-primary/10 blur-2xl" />
      <div className="absolute -bottom-32 -right-20 w-80 h-80 rounded-full bg-accent/10 blur-2xl" />

      {/* Header */}
      <div className="px-4 md:px-6 lg:px-8 pt-8 pb-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-primary/10">
            <Wind size={20} className="text-primary" />
          </div>
          <h1 className="text-xl font-semibold text-foreground">
            Breathing Exercise
          </h1>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-card border border-border hover:bg-muted transition-colors"
          aria-label="Close"
        >
          <X size={22} className="text-foreground" />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-28 relative z-10">
        <div className="w-full max-w-3xl flex flex-col items-center gap-10">
          {/* Breathing IRA */}
          <div className="relative flex items-center justify-center">
            <div
              className={`${getCircleSize()} ${getTransitionDuration()} rounded-full transition-all ease-in-out flex items-center justify-center relative overflow-visible`}
            >
              {/* Pulse rings background */}
              {phase !== "ready" && phase !== "complete" && (
                <>
                  <div className="absolute inset-x-[-20%] inset-y-[-20%] rounded-full border-2 border-primary/20 animate-ping" />
                  <div className="absolute inset-x-[-10%] inset-y-[-10%] rounded-full border border-primary/10 animate-pulse" />
                </>
              )}

              <div className="relative w-full h-full rounded-full overflow-hidden shadow-2xl border-4 border-primary/20 bg-background">
                <Image
                  src="/breath-ira.png"
                  alt="Breathing IRA"
                  fill
                  className="object-cover"
                  priority
                />
                
                {/* Countdown Overlay */}
                {phase !== "ready" && phase !== "complete" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-[2px]">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center shadow-lg">
                      <span className="text-3xl sm:text-4xl font-bold text-white drop-shadow-md">
                        {getCountDisplay()}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Text Instructions */}
          <div className="text-center space-y-3 max-w-xl">
            <h2 className="text-3xl md:text-4xl font-semibold text-foreground">
              {getPhaseText()}
            </h2>
            <p className="text-lg text-muted-foreground">
              {getPhaseInstruction()}
            </p>

            {phase !== "ready" && phase !== "complete" && (
              <p className="text-sm text-muted-foreground pt-2">
                Cycle {cycle + 1} of 3
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Action */}
      <div className="px-4 md:px-6 lg:px-8 pb-8 relative z-10">
        <div className="max-w-md mx-auto">
          {phase === "ready" && (
            <button
              onClick={startExercise}
              className="w-full py-4 px-6 rounded-full bg-primary text-primary-foreground font-semibold text-lg hover:opacity-90 transition-opacity shadow-md"
            >
              Start Exercise
            </button>
          )}

          {phase === "complete" && (
            <div className="space-y-3">
              <button
                onClick={startExercise}
                className="w-full py-4 px-6 rounded-full bg-primary text-primary-foreground font-semibold text-lg hover:opacity-90 transition-opacity shadow-md"
              >
                Do Another Round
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
