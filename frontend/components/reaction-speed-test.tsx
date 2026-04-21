"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { X, Zap, RotateCcw } from "lucide-react";

interface ReactionSpeedTestProps {
  onClose: () => void;
}

type GameState = "idle" | "waiting" | "ready" | "result" | "false-start";

function getRating(ms: number): { label: string; color: string; emoji: string } {
  if (ms < 200) return { label: "Excellent reflexes!", color: "text-emerald-500", emoji: "⚡" };
  if (ms < 300) return { label: "Great!", color: "text-green-500", emoji: "🎯" };
  if (ms < 400) return { label: "Average", color: "text-yellow-500", emoji: "👍" };
  return { label: "Try again", color: "text-orange-500", emoji: "💪" };
}

export function ReactionSpeedTest({ onClose }: ReactionSpeedTestProps) {
  const [gameState, setGameState] = useState<GameState>("idle");
  const [reactionTime, setReactionTime] = useState<number | null>(null);
  const [bestTime, setBestTime] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeRef = useRef<number>(0);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Keyboard support: Space to start / click
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        handleAreaInteraction();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const startGame = useCallback(() => {
    setGameState("waiting");
    setReactionTime(null);

    const delay = Math.random() * 3000 + 2000; // 2–5 seconds
    timerRef.current = setTimeout(() => {
      setGameState("ready");
      startTimeRef.current = performance.now();
    }, delay);
  }, []);

  const handleAreaInteraction = useCallback(() => {
    if (gameState === "idle" || gameState === "result" || gameState === "false-start") {
      return; // handled by buttons, not the area
    }

    if (gameState === "waiting") {
      // False start
      if (timerRef.current) clearTimeout(timerRef.current);
      setGameState("false-start");
      return;
    }

    if (gameState === "ready") {
      const elapsed = Math.round(performance.now() - startTimeRef.current);
      setReactionTime(elapsed);
      setAttempts((prev) => prev + 1);
      setBestTime((prev) => (prev === null ? elapsed : Math.min(prev, elapsed)));
      setGameState("result");
    }
  }, [gameState]);

  const reset = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setGameState("idle");
    setReactionTime(null);
  }, []);

  const getAreaConfig = () => {
    switch (gameState) {
      case "idle":
        return {
          bg: "bg-card border-2 border-border",
          text: "text-foreground",
          title: "Reaction Speed Test",
          subtitle: "Press Start Test or Space to begin",
          showPulse: false,
        };
      case "waiting":
        return {
          bg: "bg-red-500/90",
          text: "text-white",
          title: "Wait for green…",
          subtitle: "Don't click yet!",
          showPulse: false,
        };
      case "ready":
        return {
          bg: "bg-emerald-500",
          text: "text-white",
          title: "Click Now!",
          subtitle: "React as fast as you can!",
          showPulse: true,
        };
      case "false-start":
        return {
          bg: "bg-amber-500/90",
          text: "text-white",
          title: "Too Soon!",
          subtitle: "Wait for the green screen before clicking",
          showPulse: false,
        };
      case "result":
        return {
          bg: "bg-card border-2 border-primary/30",
          text: "text-foreground",
          title: "",
          subtitle: "",
          showPulse: false,
        };
    }
  };

  const areaConfig = getAreaConfig();
  const rating = reactionTime !== null ? getRating(reactionTime) : null;

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      {/* Background blobs */}
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-20 w-80 h-80 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="px-4 md:px-6 lg:px-8 pt-8 pb-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-primary/10">
            <Zap size={20} className="text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-foreground">Reaction Speed Test</h1>
            {bestTime !== null && (
              <p className="text-xs text-muted-foreground">
                Best: <span className="text-primary font-medium">{bestTime} ms</span>
                {attempts > 1 && ` · ${attempts} attempts`}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-card border border-border hover:bg-muted transition-colors"
          aria-label="Close"
        >
          <X size={22} className="text-foreground" />
        </button>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 md:px-6 lg:px-8 pb-8 relative z-10 gap-6">
        <div className="w-full max-w-2xl flex flex-col gap-6">

          {/* Game Area */}
          <button
            onClick={handleAreaInteraction}
            disabled={gameState === "idle" || gameState === "result" || gameState === "false-start"}
            aria-label="Game area — click when green"
            className={`
              w-full rounded-2xl transition-all duration-200 select-none
              flex flex-col items-center justify-center gap-3
              min-h-[280px] md:min-h-[320px]
              ${areaConfig.bg} ${areaConfig.text}
              ${gameState === "ready" ? "cursor-pointer active:scale-[0.99]" : ""}
              ${gameState === "waiting" ? "cursor-not-allowed" : ""}
              ${areaConfig.showPulse ? "animate-pulse" : ""}
            `}
            style={{ WebkitTapHighlightColor: "transparent" }}
          >
            {gameState === "result" && rating && reactionTime !== null ? (
              <div className="flex flex-col items-center gap-4 px-6 text-center">
                <span className="text-5xl">{rating.emoji}</span>
                <div>
                  <div className="text-5xl md:text-6xl font-bold text-foreground tabular-nums">
                    {reactionTime}
                    <span className="text-2xl font-normal text-muted-foreground ml-1">ms</span>
                  </div>
                  <div className={`text-xl font-semibold mt-2 ${rating.color}`}>
                    {rating.label}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Your reaction time
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 px-6 text-center">
                {gameState === "ready" && (
                  <Zap size={48} className="text-white drop-shadow-md" />
                )}
                {gameState === "waiting" && (
                  <div className="w-12 h-12 rounded-full border-4 border-white/40 border-t-white animate-spin" />
                )}
                {gameState === "false-start" && (
                  <span className="text-5xl">⚠️</span>
                )}
                {gameState === "idle" && (
                  <Zap size={48} className="text-primary/40" />
                )}
                <div>
                  <div className="text-2xl md:text-3xl font-bold">
                    {areaConfig.title}
                  </div>
                  <div className={`text-sm mt-1 ${gameState === "idle" ? "text-muted-foreground" : "opacity-80"}`}>
                    {areaConfig.subtitle}
                  </div>
                </div>
              </div>
            )}
          </button>

          {/* Score context bar */}
          {gameState === "result" && reactionTime !== null && (
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { label: "< 200 ms", rating: "Excellent", active: reactionTime < 200 },
                { label: "200–300 ms", rating: "Great", active: reactionTime >= 200 && reactionTime < 300 },
                { label: "300–400 ms", rating: "Average", active: reactionTime >= 300 && reactionTime < 400 },
              ].map((tier) => (
                <div
                  key={tier.label}
                  className={`p-3 rounded-xl border text-xs transition-all ${
                    tier.active
                      ? "bg-primary/10 border-primary/30 text-primary font-semibold"
                      : "bg-muted/30 border-border text-muted-foreground"
                  }`}
                >
                  <div className="font-medium">{tier.rating}</div>
                  <div className="mt-0.5 opacity-70">{tier.label}</div>
                </div>
              ))}
            </div>
          )}

          {/* Keyboard hint */}
          {(gameState === "idle" || gameState === "result" || gameState === "false-start") && (
            <p className="text-center text-xs text-muted-foreground">
              Press <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-xs">Space</kbd> or click the area when green
            </p>
          )}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="px-4 md:px-6 lg:px-8 pb-8 relative z-10">
        <div className="max-w-2xl mx-auto">
          {(gameState === "idle") && (
            <button
              onClick={startGame}
              className="w-full py-4 px-6 rounded-full bg-primary text-primary-foreground font-semibold text-lg hover:opacity-90 transition-opacity shadow-md"
            >
              Start Test
            </button>
          )}

          {(gameState === "result" || gameState === "false-start") && (
            <div className="flex gap-3">
              <button
                onClick={reset}
                className="flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-full bg-muted text-foreground font-semibold text-lg hover:bg-muted/80 transition-colors"
              >
                <RotateCcw size={18} />
                Reset
              </button>
              <button
                onClick={startGame}
                className="flex-1 py-4 px-6 rounded-full bg-primary text-primary-foreground font-semibold text-lg hover:opacity-90 transition-opacity shadow-md"
              >
                {gameState === "result" ? "Play Again" : "Try Again"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
