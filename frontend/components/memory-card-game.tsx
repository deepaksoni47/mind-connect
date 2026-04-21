"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { X, RotateCcw, Timer, Hash, Trophy } from "lucide-react";

interface MemoryCardGameProps {
  onClose: () => void;
}

const CARD_EMOJIS = ["🌊", "🌿", "🌸", "☀️", "🍃", "🦋", "🌙", "⭐"];

interface Card {
  id: number;
  emoji: string;
  pairId: number;
  isFlipped: boolean;
  isMatched: boolean;
}

// Fisher-Yates shuffle
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function createDeck(): Card[] {
  const pairs = CARD_EMOJIS.flatMap((emoji, pairId) => [
    { id: pairId * 2, emoji, pairId, isFlipped: false, isMatched: false },
    { id: pairId * 2 + 1, emoji, pairId, isFlipped: false, isMatched: false },
  ]);
  return shuffle(pairs);
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export function MemoryCardGame({ onClose }: MemoryCardGameProps) {
  const [cards, setCards] = useState<Card[]>(createDeck);
  const [firstCard, setFirstCard] = useState<Card | null>(null);
  const [secondCard, setSecondCard] = useState<Card | null>(null);
  const [lockBoard, setLockBoard] = useState(false);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [glowIds, setGlowIds] = useState<Set<number>>(new Set());

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Timer
  useEffect(() => {
    if (timerActive && !gameWon) {
      timerRef.current = setInterval(() => setElapsed((t) => t + 1), 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerActive, gameWon]);

  // Check for win
  useEffect(() => {
    if (matchedPairs === CARD_EMOJIS.length && matchedPairs > 0) {
      setGameWon(true);
      setTimerActive(false);
    }
  }, [matchedPairs]);

  // Check pair after second card selection
  useEffect(() => {
    if (!firstCard || !secondCard) return;
    setLockBoard(true);

    if (firstCard.pairId === secondCard.pairId) {
      // Match!
      const matchedSet = new Set([firstCard.id, secondCard.id]);
      setGlowIds(matchedSet);
      setTimeout(() => setGlowIds(new Set()), 800);

      setCards((prev) =>
        prev.map((c) =>
          c.id === firstCard.id || c.id === secondCard.id
            ? { ...c, isMatched: true }
            : c
        )
      );
      setMatchedPairs((p) => p + 1);
      resetTurn(false);
    } else {
      // No match — flip back after 1 second
      setTimeout(() => {
        setCards((prev) =>
          prev.map((c) =>
            c.id === firstCard.id || c.id === secondCard.id
              ? { ...c, isFlipped: false }
              : c
          )
        );
        resetTurn(false);
      }, 1000);
    }
    setMoves((m) => m + 1);
  }, [firstCard, secondCard]); // eslint-disable-line react-hooks/exhaustive-deps

  function resetTurn(unlock = true) {
    setFirstCard(null);
    setSecondCard(null);
    if (unlock) setLockBoard(false);
    setTimeout(() => setLockBoard(false), 50);
  }

  const handleCardClick = useCallback(
    (card: Card) => {
      if (lockBoard || card.isFlipped || card.isMatched) return;

      if (!timerActive) setTimerActive(true);

      // Flip the card
      setCards((prev) =>
        prev.map((c) => (c.id === card.id ? { ...c, isFlipped: true } : c))
      );

      if (!firstCard) {
        setFirstCard(card);
      } else if (!secondCard && card.id !== firstCard.id) {
        setSecondCard(card);
        setLockBoard(true);
      }
    },
    [lockBoard, firstCard, secondCard, timerActive]
  );

  const restart = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setCards(createDeck());
    setFirstCard(null);
    setSecondCard(null);
    setLockBoard(false);
    setMoves(0);
    setMatchedPairs(0);
    setElapsed(0);
    setTimerActive(false);
    setGameWon(false);
    setGlowIds(new Set());
  }, []);

  const accuracy =
    moves > 0
      ? Math.round((CARD_EMOJIS.length / moves) * 100)
      : 100;

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      {/* Background blobs */}
      <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-20 w-80 h-80 rounded-full bg-purple-500/10 blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="px-4 md:px-6 pt-8 pb-4 flex items-center justify-between relative z-10 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-primary/10">
            <Trophy size={20} className="text-primary" />
          </div>
          <h1 className="text-xl font-semibold text-foreground">Memory Match</h1>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-card border border-border hover:bg-muted transition-colors"
          aria-label="Close"
        >
          <X size={22} className="text-foreground" />
        </button>
      </div>

      {/* Stats Bar */}
      <div className="px-4 md:px-6 pb-4 relative z-10 flex-shrink-0">
        <div className="max-w-lg mx-auto flex items-center justify-between bg-card border border-border rounded-2xl px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2 text-sm">
            <Timer size={15} className="text-primary" />
            <span className="font-mono font-medium text-foreground tabular-nums">
              {formatTime(elapsed)}
            </span>
          </div>
          <div className="w-px h-5 bg-border" />
          <div className="flex items-center gap-2 text-sm">
            <Hash size={15} className="text-primary" />
            <span className="font-medium text-foreground">
              {moves} <span className="text-muted-foreground font-normal">moves</span>
            </span>
          </div>
          <div className="w-px h-5 bg-border" />
          <div className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{matchedPairs}</span>/{CARD_EMOJIS.length} pairs
          </div>
          <div className="w-px h-5 bg-border" />
          <button
            onClick={restart}
            className="flex items-center gap-1.5 text-sm text-primary hover:opacity-80 transition-opacity font-medium"
          >
            <RotateCcw size={14} />
            Restart
          </button>
        </div>
      </div>

      {/* Game Board */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 md:px-6 pb-6 relative z-10 overflow-y-auto">
        <div className="w-full max-w-lg">
          {!gameWon ? (
            <div
              className="grid gap-3"
              style={{ gridTemplateColumns: "repeat(4, 1fr)" }}
            >
              {cards.map((card) => {
                const isGlowing = glowIds.has(card.id);
                return (
                  <button
                    key={card.id}
                    onClick={() => handleCardClick(card)}
                    disabled={card.isFlipped || card.isMatched || lockBoard}
                    aria-label={card.isFlipped || card.isMatched ? card.emoji : "Face-down card"}
                    className="aspect-square relative focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
                    style={{ perspective: "600px" }}
                  >
                    {/* Card inner (3D flip) */}
                    <div
                      className="w-full h-full relative transition-transform duration-500"
                      style={{
                        transformStyle: "preserve-3d",
                        transform: card.isFlipped || card.isMatched ? "rotateY(180deg)" : "rotateY(0deg)",
                      }}
                    >
                      {/* Back face */}
                      <div
                        className="absolute inset-0 rounded-xl bg-primary/20 border-2 border-primary/30 flex items-center justify-center shadow-md hover:bg-primary/30 transition-colors"
                        style={{ backfaceVisibility: "hidden" }}
                      >
                        <span className="text-primary/40 text-2xl font-bold select-none">?</span>
                      </div>
                      {/* Front face */}
                      <div
                        className={`absolute inset-0 rounded-xl border-2 flex items-center justify-center shadow-md transition-all duration-300 ${
                          card.isMatched
                            ? "bg-emerald-500/15 border-emerald-500/40"
                            : "bg-card border-primary/20"
                        } ${isGlowing ? "ring-2 ring-emerald-400 ring-offset-1 ring-offset-background" : ""}`}
                        style={{
                          backfaceVisibility: "hidden",
                          transform: "rotateY(180deg)",
                        }}
                      >
                        <span className="text-3xl md:text-4xl select-none">{card.emoji}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            /* Win Screen */
            <div className="flex flex-col items-center gap-6 text-center py-8">
              <div className="w-24 h-24 rounded-full bg-emerald-500/15 flex items-center justify-center">
                <Trophy size={44} className="text-emerald-500" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl md:text-4xl font-semibold text-foreground">
                  Great job!
                </h2>
                <p className="text-lg text-muted-foreground max-w-sm">
                  You completed the focus reset.
                </p>
              </div>

              {/* Stats summary */}
              <div className="grid grid-cols-3 gap-4 w-full max-w-sm">
                {[
                  { label: "Time", value: formatTime(elapsed), icon: "⏱️" },
                  { label: "Moves", value: `${moves}`, icon: "🔄" },
                  { label: "Accuracy", value: `${accuracy}%`, icon: "🎯" },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="p-4 rounded-2xl bg-card border border-border shadow-sm"
                  >
                    <div className="text-2xl mb-1">{s.icon}</div>
                    <div className="text-xl font-bold text-foreground tabular-nums">{s.value}</div>
                    <div className="text-xs text-muted-foreground">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-3 w-full max-w-sm">
                <button
                  onClick={restart}
                  className="w-full py-4 px-6 rounded-full bg-primary text-primary-foreground font-semibold text-lg hover:opacity-90 transition-opacity shadow-md"
                >
                  Play Again
                </button>
                <button
                  onClick={onClose}
                  className="w-full py-4 px-6 rounded-full bg-muted text-foreground font-semibold text-lg hover:bg-muted/80 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
