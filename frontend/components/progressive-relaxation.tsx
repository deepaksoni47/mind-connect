"use client";

import { useState, useEffect } from "react";
import { X, HandHeart } from "lucide-react";

interface ProgressiveRelaxationProps {
  onClose: () => void;
}

type Phase = "intro" | "active" | "complete";

const MUSCLE_GROUPS = [
  {
    emoji: "✊",
    title: "Hands & Forearms",
    tense: "Make tight fists with both hands. Squeeze hard.",
    relax:
      "Let your hands fall open. Feel the warmth spread through your fingers.",
  },
  {
    emoji: "💪",
    title: "Upper Arms",
    tense: "Curl your arms like a bicep flex and tense your upper arms.",
    relax: "Release and let your arms feel heavy at your sides.",
  },
  {
    emoji: "🦷",
    title: "Jaw & Face",
    tense:
      "Clench your jaw, scrunch your nose, and squeeze your eyes shut tight.",
    relax:
      "Let your jaw drop slightly, relax your face completely. Feel the softness.",
  },
  {
    emoji: "🧠",
    title: "Forehead",
    tense: "Raise your eyebrows as high as possible, furrowing your forehead.",
    relax: "Smooth your brow, let your forehead feel cool and still.",
  },
  {
    emoji: "🫁",
    title: "Chest & Abdomen",
    tense: "Take a deep breath in and hold. Tighten your stomach muscles.",
    relax: "Exhale slowly. Feel your chest and belly sink into ease.",
  },
  {
    emoji: "🦵",
    title: "Thighs & Legs",
    tense: "Press your thighs together and tighten your legs as hard as you can.",
    relax: "Release everything. Let your legs feel heavy and still.",
  },
  {
    emoji: "🦶",
    title: "Feet & Calves",
    tense: "Curl your toes downward and tense your calves.",
    relax: "Relax your feet and toes completely. Feel the ground beneath you.",
  },
];

const TENSE_SECONDS = 7;
const RELAX_SECONDS = 15;

export function ProgressiveRelaxation({ onClose }: ProgressiveRelaxationProps) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [muscleIndex, setMuscleIndex] = useState(0);
  const [isTensing, setIsTensing] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(TENSE_SECONDS);

  const currentMuscle = MUSCLE_GROUPS[muscleIndex];
  const totalDuration = isTensing ? TENSE_SECONDS : RELAX_SECONDS;
  const progress = ((totalDuration - secondsLeft) / totalDuration) * 100;

  useEffect(() => {
    if (phase !== "active") return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (isTensing) {
            setIsTensing(false);
            setSecondsLeft(RELAX_SECONDS);
          } else {
            const nextIndex = muscleIndex + 1;
            if (nextIndex >= MUSCLE_GROUPS.length) {
              setPhase("complete");
            } else {
              setMuscleIndex(nextIndex);
              setIsTensing(true);
              setSecondsLeft(TENSE_SECONDS);
            }
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, muscleIndex, isTensing]);

  const handleStart = () => {
    setPhase("active");
    setMuscleIndex(0);
    setIsTensing(true);
    setSecondsLeft(TENSE_SECONDS);
  };

  const handleSkip = () => {
    if (isTensing) {
      setIsTensing(false);
      setSecondsLeft(RELAX_SECONDS);
    } else {
      const nextIndex = muscleIndex + 1;
      if (nextIndex >= MUSCLE_GROUPS.length) {
        setPhase("complete");
      } else {
        setMuscleIndex(nextIndex);
        setIsTensing(true);
        setSecondsLeft(TENSE_SECONDS);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      {/* Soft background shapes */}
      <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-secondary/10 blur-2xl" />
      <div className="absolute -bottom-32 -right-20 w-80 h-80 rounded-full bg-primary/10 blur-2xl" />

      {/* Header */}
      <div className="px-4 md:px-6 lg:px-8 pt-8 pb-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-secondary/15">
            <HandHeart size={20} className="text-secondary" />
          </div>
          <h1 className="text-xl font-semibold text-foreground">
            Progressive Relaxation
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

      {/* Progress Bar */}
      {phase === "active" && (
        <div className="px-4 md:px-6 lg:px-8 pb-4 relative z-10">
          <div className="max-w-3xl mx-auto">
            <div className="flex gap-1.5">
              {MUSCLE_GROUPS.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 flex-1 rounded-full transition-colors ${
                    idx < muscleIndex
                      ? "bg-secondary"
                      : idx === muscleIndex
                        ? "bg-secondary/50"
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
            <div className="w-24 h-24 rounded-full bg-secondary/15 flex items-center justify-center">
              <HandHeart size={40} className="text-secondary" />
            </div>
            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl font-semibold text-foreground">
                Progressive Muscle Relaxation
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl">
                Tense each muscle group for 7 seconds, then release and enjoy
                15 seconds of deep relaxation. Move through 7 groups from hands
                to feet.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 w-full max-w-2xl pt-4">
              {MUSCLE_GROUPS.map((group, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-card border border-border text-center"
                >
                  <div className="text-2xl mb-1">{group.emoji}</div>
                  <div className="text-xs font-medium text-foreground leading-tight">
                    {group.title}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {phase === "active" && (
          <div className="w-full max-w-3xl flex flex-col items-center gap-8 text-center animate-in fade-in duration-500">
            <div className="text-7xl">{currentMuscle.emoji}</div>

            {/* Status badge */}
            <span
              className={`px-5 py-2 rounded-full text-sm font-semibold ${
                isTensing
                  ? "bg-rose-500/15 text-rose-500"
                  : "bg-secondary/15 text-secondary"
              }`}
            >
              {isTensing ? "⚡ Tense" : "🌊 Relax"}
            </span>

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
                  className={`transition-all duration-1000 ${isTensing ? "text-rose-500" : "text-secondary"}`}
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
                {currentMuscle.title}
              </h2>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                {isTensing ? currentMuscle.tense : currentMuscle.relax}
              </p>
              <p className="text-sm text-muted-foreground">
                Group {muscleIndex + 1} of {MUSCLE_GROUPS.length}
              </p>
            </div>
          </div>
        )}

        {phase === "complete" && (
          <div className="w-full max-w-3xl flex flex-col items-center gap-8 text-center">
            <div className="w-24 h-24 rounded-full bg-secondary/15 flex items-center justify-center">
              <span className="text-5xl">💆</span>
            </div>
            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl font-semibold text-foreground">
                Fully Relaxed
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl">
                You've completed all 7 muscle groups. Your body should feel
                noticeably lighter and more at ease. Take a moment to enjoy
                this feeling before moving on.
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
              className="w-full py-4 px-6 rounded-full bg-secondary text-secondary-foreground font-semibold text-lg hover:opacity-90 transition-opacity shadow-md"
            >
              Start Relaxing
            </button>
          )}

          {phase === "active" && (
            <button
              onClick={handleSkip}
              className="w-full py-4 px-6 rounded-full bg-muted text-foreground font-semibold text-lg hover:bg-muted/80 transition-colors"
            >
              Skip
            </button>
          )}

          {phase === "complete" && (
            <div className="space-y-3">
              <button
                onClick={handleStart}
                className="w-full py-4 px-6 rounded-full bg-secondary text-secondary-foreground font-semibold text-lg hover:opacity-90 transition-opacity shadow-md"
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
