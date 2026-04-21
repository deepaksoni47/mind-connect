"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { X, RotateCcw, Target, Timer } from "lucide-react";

interface AimTrainerProps {
  onClose: () => void;
}

type GameState = "idle" | "playing" | "ended";

interface TargetPos {
  x: number;
  y: number;
  size: number;
  key: number; // unique key to force re-render / re-animation
}

const GAME_DURATION = 30; // seconds
const BASE_TARGET_SIZE = 56; // px
const MIN_TARGET_SIZE = 32; // px — floors at this when difficulty scales
const SHRINK_EVERY = 5; // shrink after every N hits

function getFeedback(accuracy: number): { text: string; emoji: string } {
  if (accuracy >= 90) return { text: "Sharp focus!", emoji: "🎯" };
  if (accuracy >= 70) return { text: "Great aim!", emoji: "✨" };
  if (accuracy >= 50) return { text: "Good, keep practicing.", emoji: "👍" };
  return { text: "Try again.", emoji: "💪" };
}

function randomTarget(
  containerW: number,
  containerH: number,
  size: number,
  key: number
): TargetPos {
  const padding = 8;
  const x = Math.random() * (containerW - size - padding * 2) + padding;
  const y = Math.random() * (containerH - size - padding * 2) + padding;
  return { x, y, size, key };
}

export function AimTrainer({ onClose }: AimTrainerProps) {
  const [gameState, setGameState] = useState<GameState>("idle");
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [target, setTarget] = useState<TargetPos | null>(null);
  const [clickedKey, setClickedKey] = useState<number | null>(null); // for pop anim

  const containerRef = useRef<HTMLDivElement>(null);
  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const targetKeyRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalClicks = hits + misses;
  const accuracy = totalClicks > 0 ? Math.round((hits / totalClicks) * 100) : 0;

  // Sync refs so event handlers always have fresh values
  useEffect(() => { hitsRef.current = hits; }, [hits]);
  useEffect(() => { missesRef.current = misses; }, [misses]);

  const spawnTarget = useCallback((currentHits: number) => {
    const container = containerRef.current;
    if (!container) return;
    const { clientWidth: w, clientHeight: h } = container;
    const shrinks = Math.floor(currentHits / SHRINK_EVERY);
    const size = Math.max(MIN_TARGET_SIZE, BASE_TARGET_SIZE - shrinks * 6);
    targetKeyRef.current += 1;
    setTarget(randomTarget(w, h, size, targetKeyRef.current));
  }, []);

  const endGame = useCallback(() => {
    setGameState("ended");
    setTarget(null);
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  const startGame = useCallback(() => {
    hitsRef.current = 0;
    missesRef.current = 0;
    targetKeyRef.current = 0;
    setHits(0);
    setMisses(0);
    setTimeLeft(GAME_DURATION);
    setClickedKey(null);
    setGameState("playing");

    // Start timer
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          setGameState("ended");
          setTarget(null);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    // Spawn first target after brief delay
    setTimeout(() => spawnTarget(0), 100);
  }, [spawnTarget]);

  // Keyboard: Space to start
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === "Space" && gameState === "idle") {
        e.preventDefault();
        startGame();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [gameState, startGame]);

  // Cleanup on unmount
  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  const handleTargetClick = useCallback(
    (e: React.MouseEvent, t: TargetPos) => {
      e.stopPropagation();
      if (gameState !== "playing") return;
      setClickedKey(t.key);
      const newHits = hitsRef.current + 1;
      setHits(newHits);
      hitsRef.current = newHits;
      // Small delay for pop animation, then spawn new target
      setTimeout(() => {
        setClickedKey(null);
        spawnTarget(newHits);
      }, 120);
    },
    [gameState, spawnTarget]
  );

  const handleAreaClick = useCallback(() => {
    if (gameState !== "playing") return;
    const newMisses = missesRef.current + 1;
    setMisses(newMisses);
    missesRef.current = newMisses;
  }, [gameState]);

  const restart = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setGameState("idle");
    setTarget(null);
    setHits(0);
    setMisses(0);
    setTimeLeft(GAME_DURATION);
    setClickedKey(null);
  }, []);

  const feedback = getFeedback(accuracy);
  const timerPct = (timeLeft / GAME_DURATION) * 100;
  const timerColor =
    timeLeft > 15
      ? "bg-emerald-500"
      : timeLeft > 7
      ? "bg-amber-500"
      : "bg-red-500";

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      {/* Background blobs */}
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-rose-500/10 blur-2xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-20 w-80 h-80 rounded-full bg-primary/10 blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="px-4 md:px-6 pt-8 pb-3 flex items-center justify-between relative z-10 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-rose-500/10">
            <Target size={20} className="text-rose-500" />
          </div>
          <h1 className="text-xl font-semibold text-foreground">Aim Trainer</h1>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-card border border-border hover:bg-muted transition-colors"
          aria-label="Close"
        >
          <X size={22} className="text-foreground" />
        </button>
      </div>

      {/* Stats Bar (visible while playing) */}
      {gameState === "playing" && (
        <div className="px-4 md:px-6 pb-3 relative z-10 flex-shrink-0">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center justify-between bg-card border border-border rounded-2xl px-4 py-2.5 shadow-sm gap-4">
              {/* Timer */}
              <div className="flex items-center gap-2 min-w-[70px]">
                <Timer size={15} className="text-primary flex-shrink-0" />
                <span className="font-mono font-bold text-foreground tabular-nums">
                  {timeLeft}s
                </span>
              </div>
              {/* Timer bar */}
              <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${timerColor}`}
                  style={{ width: `${timerPct}%` }}
                />
              </div>
              {/* Score chips */}
              <div className="flex items-center gap-3 flex-shrink-0 text-sm">
                <span className="text-emerald-500 font-semibold">
                  {hits} <span className="text-muted-foreground font-normal">hits</span>
                </span>
                <span className="text-rose-500 font-semibold">
                  {misses} <span className="text-muted-foreground font-normal">miss</span>
                </span>
                <span className="text-foreground font-semibold">
                  {accuracy}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Game Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 md:px-6 pb-6 relative z-10">
        <div className="w-full max-w-2xl">

          {/* Idle screen */}
          {gameState === "idle" && (
            <div className="flex flex-col items-center gap-8 text-center py-8">
              <div className="w-24 h-24 rounded-full bg-rose-500/10 flex items-center justify-center">
                <Target size={44} className="text-rose-500" />
              </div>
              <div className="space-y-3">
                <h2 className="text-3xl md:text-4xl font-semibold text-foreground">Aim Trainer</h2>
                <p className="text-muted-foreground max-w-sm">
                  Click every target as fast as you can. You have{" "}
                  <strong className="text-foreground">{GAME_DURATION} seconds</strong>.
                  Targets shrink as you improve — stay sharp!
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3 w-full max-w-xs text-sm text-center">
                {[
                  { label: "Duration", value: `${GAME_DURATION}s` },
                  { label: "One target", value: "at a time" },
                  { label: "Shrinks", value: `every ${SHRINK_EVERY} hits` },
                ].map((i) => (
                  <div key={i.label} className="p-3 rounded-xl bg-muted/50 border border-border">
                    <div className="font-semibold text-foreground">{i.value}</div>
                    <div className="text-muted-foreground text-xs mt-0.5">{i.label}</div>
                  </div>
                ))}
              </div>
              <button
                onClick={startGame}
                className="px-10 py-4 rounded-full bg-rose-500 text-white font-semibold text-lg hover:opacity-90 transition-opacity shadow-md shadow-rose-500/25"
              >
                Start Game
              </button>
              <p className="text-xs text-muted-foreground">
                Or press <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-xs">Space</kbd>
              </p>
            </div>
          )}

          {/* Playing: interactive target area */}
          {gameState === "playing" && (
            <div
              ref={containerRef}
              onClick={handleAreaClick}
              className="relative w-full rounded-2xl bg-card border-2 border-border shadow-inner overflow-hidden select-none cursor-crosshair"
              style={{ height: "min(400px, 55vh)" }}
            >
              {target && (
                <button
                  key={target.key}
                  onClick={(e) => handleTargetClick(e, target)}
                  style={{
                    position: "absolute",
                    left: target.x,
                    top: target.y,
                    width: target.size,
                    height: target.size,
                  }}
                  className={`rounded-full bg-rose-500 shadow-lg shadow-rose-500/40 border-4 border-white/30
                    focus:outline-none
                    transition-transform duration-100
                    hover:scale-110 active:scale-95
                    ${clickedKey === target.key ? "scale-50 opacity-0" : "scale-100 opacity-100"}
                    aim-target-fadein
                  `}
                  aria-label="Click target"
                />
              )}
            </div>
          )}

          {/* End screen */}
          {gameState === "ended" && (
            <div className="flex flex-col items-center gap-6 text-center py-6">
              <div className="text-5xl">{feedback.emoji}</div>
              <div className="space-y-1">
                <h2 className="text-3xl md:text-4xl font-semibold text-foreground">
                  Time's Up!
                </h2>
                <p className="text-lg text-rose-500 font-medium">{feedback.text}</p>
              </div>

              {/* Summary grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-sm sm:max-w-none sm:w-auto">
                {[
                  { label: "Hits", value: hits, color: "text-emerald-500" },
                  { label: "Misses", value: misses, color: "text-rose-500" },
                  { label: "Total Clicks", value: totalClicks, color: "text-foreground" },
                  {
                    label: "Accuracy",
                    value: `${accuracy}%`,
                    color:
                      accuracy >= 70
                        ? "text-emerald-500"
                        : accuracy >= 50
                        ? "text-amber-500"
                        : "text-rose-500",
                  },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="p-4 rounded-2xl bg-card border border-border shadow-sm min-w-[100px]"
                  >
                    <div className={`text-2xl font-bold tabular-nums ${s.color}`}>{s.value}</div>
                    <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-3 w-full max-w-xs">
                <button
                  onClick={startGame}
                  className="w-full py-4 px-6 rounded-full bg-rose-500 text-white font-semibold text-lg hover:opacity-90 transition-opacity shadow-md shadow-rose-500/20"
                >
                  Play Again
                </button>
                <button
                  onClick={restart}
                  className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-full bg-muted text-foreground font-semibold text-lg hover:bg-muted/80 transition-colors"
                >
                  <RotateCcw size={18} />
                  Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Inject target fade-in keyframe */}
      <style>{`
        @keyframes aimTargetIn {
          from { transform: scale(0.4); opacity: 0; }
          to   { transform: scale(1);   opacity: 1; }
        }
        .aim-target-fadein {
          animation: aimTargetIn 0.18s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
      `}</style>
    </div>
  );
}
