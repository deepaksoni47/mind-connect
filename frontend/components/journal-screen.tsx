"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Save,
  Loader2,
  CheckCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Trash2,
  Edit2,
  Sparkles,
  Share2,
} from "lucide-react";
import { journalService } from "@/services/journalService";
import type { JournalEntrySummary } from "@/services/types";
import {
  decryptJournalText,
  encryptJournalText,
  MISSING_JOURNAL_KEY_MESSAGE,
} from "@/lib/journalEncryption";
import { useAuth } from "@/context/AuthContext";

// ── Client-side encryption helpers ───────────────────────
interface JournalScreenProps {
  onNavigateToStories?: () => void;
  onNavigateToCreateStory?: () => void;
}

// Mood data with subtle colors
const MOODS = [
  { value: 1, label: "Difficult", color: "#D6A6A6" }, // soft rose
  { value: 2, label: "Struggling", color: "#D0B3A3" }, // warm tan
  { value: 3, label: "Neutral", color: "#B8B8B8" }, // muted gray
  { value: 4, label: "Good", color: "#A5C7A5" }, // soft green
  { value: 5, label: "Great", color: "#9BB8A7" }, // muted sage
];

export function JournalScreen({
  onNavigateToStories,
  onNavigateToCreateStory,
}: JournalScreenProps = {}) {
  const { role, username } = useAuth();
  const [content, setContent] = useState("");
  const [mood, setMood] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [entries, setEntries] = useState<JournalEntrySummary[]>([]);
  const [showEntries, setShowEntries] = useState(true);
  const [loadingEntries, setLoadingEntries] = useState(false);
  const [selectedEntry, setSelectedEntry] =
    useState<JournalEntrySummary | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [reflectionFromStory, setReflectionFromStory] = useState<string | null>(
    null,
  );

  const loadEntries = useCallback(async () => {
    setLoadingEntries(true);
    try {
      const token = localStorage.getItem("mc_session_token") || undefined;
      const data = await journalService.listEntries({ token });

      // Decrypt entries and extract preview
      const decryptedEntries = await Promise.all(
        (Array.isArray(data) ? data : []).map(async (entry) => {
          try {
            const decrypted = await decryptJournalText(
              entry.encryptedPayload,
              entry.iv,
              {
                username,
                isAuthenticatedUser: role === "user",
              },
            );
            if (!decrypted.ok) {
              return {
                ...entry,
                preview: decrypted.message,
                mood: null,
              };
            }

            const parsed = JSON.parse(decrypted.plaintext);
            const preview =
              typeof parsed.content === "string"
                ? parsed.content.substring(0, 150)
                : "";

            if (
              decrypted.keyKind === "legacy" &&
              role === "user" &&
              username
            ) {
              try {
                const migrated = await encryptJournalText(decrypted.plaintext, {
                  username,
                  isAuthenticatedUser: true,
                });
                await journalService.updateEntry(entry.id, migrated, { token });
              } catch (migrationError) {
                console.error("Journal migration failed:", migrationError);
              }
            }
            return {
              ...entry,
              preview,
              mood: parsed.mood,
            };
          } catch {
            return {
              ...entry,
              preview: MISSING_JOURNAL_KEY_MESSAGE,
              mood: null,
            };
          }
        }),
      );

      setEntries(decryptedEntries as any);
    } catch {
      // silently fail — entries list is optional
    } finally {
      setLoadingEntries(false);
    }
  }, [role, username]);

  // Check for reflection from story on mount
  useEffect(() => {
    const data = sessionStorage.getItem("journal_reflection_data");
    if (data) {
      try {
        const parsed = JSON.parse(data);
        if (parsed.content) {
          setContent(parsed.content);
          setReflectionFromStory(parsed.content);
          sessionStorage.removeItem("journal_reflection_data");
        }
      } catch {
        // ignore parse errors
      }
    }
  }, []);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const handleSave = async () => {
    if (!content.trim()) return;
    setSaving(true);
    setSaveSuccess(false);

    try {
      const token = localStorage.getItem("mc_session_token") || undefined;
      const fullText = JSON.stringify({
        content,
        mood,
        savedAt: new Date().toISOString(),
      });
      const { encryptedPayload, iv, keyId } = await encryptJournalText(
        fullText,
        {
          username,
          isAuthenticatedUser: role === "user",
        },
      );

      await journalService.createEntry(
        { encryptedPayload, iv, keyId },
        { token },
      );

      setSaveSuccess(true);
      setContent("");
      setMood(null);
      setTimeout(() => setSaveSuccess(false), 3000);
      await loadEntries();
    } catch (error) {
      console.error("Failed to save journal entry:", error);
      alert("Failed to save entry. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEntry = async (entryId: string) => {
    try {
      const token = localStorage.getItem("mc_session_token") || undefined;
      await journalService.deleteEntry(entryId, { token });
      await loadEntries();
      setDeleteConfirm(null);
    } catch (error) {
      console.error("Failed to delete entry:", error);
      alert("Failed to delete entry. Please try again.");
    }
  };

  const getMoodLabel = (moodValue: number | null) => {
    if (moodValue === null) return null;
    return MOODS.find((m) => m.value === moodValue);
  };

  const getMoodColor = (moodValue: number | null) => {
    return getMoodLabel(moodValue)?.color || "#B8B8B8";
  };

  // If an entry is selected, show detail view
  if (selectedEntry) {
    return (
      <div className="min-h-screen flex flex-col bg-background pb-24 lg:pb-12">
        {/* Header */}
        <div className="px-4 md:px-6 lg:px-8 pt-8 pb-6 border-b border-border">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <h1 className="text-3xl font-semibold text-foreground">Entry</h1>
            <button
              onClick={() => setSelectedEntry(null)}
              className="text-lg text-muted-foreground hover:text-foreground transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 md:px-6 lg:px-8 py-8">
          <div className="max-w-3xl mx-auto">
            {/* Date and Mood */}
            <div className="mb-8 space-y-4">
              <p className="text-sm text-muted-foreground">
                {new Date(selectedEntry.createdAt).toLocaleDateString([], {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
              {selectedEntry && (
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: getMoodColor(null) }}
                  />
                  <span className="text-sm text-muted-foreground">
                    Private entry
                  </span>
                </div>
              )}
            </div>

            {/* Entry Content */}
            <div className="prose prose-sm max-w-none mb-12">
              <p className="text-lg leading-relaxed text-foreground whitespace-pre-wrap">
                {selectedEntry.preview}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-8 border-t border-border">
              <button
                onClick={() => {
                  setSelectedEntry(null);
                }}
                className="px-4 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => {
                  setDeleteConfirm(selectedEntry.id);
                }}
                className="px-4 py-2 rounded-lg text-sm text-destructive hover:bg-destructive/10 transition-colors flex items-center gap-2"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>

            {/* Delete Confirmation */}
            {deleteConfirm === selectedEntry.id && (
              <div className="mt-6 p-6 rounded-2xl bg-destructive/10 border border-destructive/20">
                <p className="text-foreground mb-4">
                  Are you sure you want to delete this entry? This action can't
                  be undone.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setDeleteConfirm(null)}
                    className="px-4 py-2 rounded-lg text-sm bg-muted text-foreground hover:bg-muted/80 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      handleDeleteEntry(selectedEntry.id);
                      setSelectedEntry(null);
                    }}
                    className="px-4 py-2 rounded-lg text-sm bg-destructive text-destructive-foreground hover:opacity-90 transition-opacity"
                  >
                    Delete Entry
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Main journal view
  return (
    <div className="min-h-screen flex flex-col bg-background pb-24 lg:pb-12">
      {/* Header */}
      <div className="px-4 md:px-6 lg:px-8 pt-8 md:pt-12 pb-6 md:pb-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-5xl md:text-6xl lg:text-6xl font-semibold text-foreground leading-tight">
            Journal
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mt-4">
            This space is just for you.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 lg:px-8 py-6 md:py-8">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* New Entry Card */}
          <div className="p-8 rounded-2xl bg-card border border-border shadow-md">
            {/* Mood Selector */}
            <div className="mb-8">
              <p className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wide">
                How are you feeling?
              </p>
              <div className="flex flex-wrap gap-3">
                {MOODS.map((m) => (
                  <button
                    key={m.value}
                    onClick={() => setMood(m.value === mood ? null : m.value)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      mood === m.value
                        ? "text-white shadow-md scale-105"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                    style={{
                      backgroundColor: mood === m.value ? m.color : undefined,
                    }}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Text Input */}
            <div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write what's on your mind..."
                className="w-full min-h-64 p-0 bg-transparent text-lg text-foreground placeholder-muted-foreground focus:outline-none resize-none"
                style={{ lineHeight: "1.7" }}
              />
            </div>
          </div>

          {/* Reflection from Story Notice */}
          {reflectionFromStory && (
            <div className="p-6 rounded-2xl bg-secondary/8 border border-border">
              <p className="text-sm text-foreground">
                This reflection was inspired by a story you read. Feel free to
                edit it and make it your own.
              </p>
            </div>
          )}

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={!content.trim() || saving}
            className={`w-full py-4 px-6 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-md ${
              saveSuccess
                ? "bg-primary/20 text-primary"
                : "bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50"
            }`}
          >
            {saving ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Saving...
              </>
            ) : saveSuccess ? (
              <>
                <CheckCircle size={20} />
                Saved
              </>
            ) : (
              <>
                <Save size={20} />
                Save Entry
              </>
            )}
          </button>

          {/* Privacy Assurance */}
          <div className="p-6 rounded-2xl bg-primary/8 border border-border">
            <p className="text-sm text-foreground leading-relaxed">
              Your journal entries are private and encrypted. No one else can
              see them.
            </p>
          </div>

          {/* Stories Section - Two Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Read Stories Card */}
            <button
              onClick={onNavigateToStories}
              className="p-8 rounded-2xl bg-card border border-border shadow-md hover:shadow-lg transition-all text-left"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-secondary/15">
                      <Sparkles size={20} className="text-secondary" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">
                      Read Stories
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Explore real stories and find hope in shared experiences.
                  </p>
                </div>
                <div className="text-secondary text-xl flex-shrink-0">→</div>
              </div>
            </button>

            {/* Add Public Post Card */}
            <button
              onClick={onNavigateToCreateStory}
              className="p-8 rounded-2xl bg-card border border-border shadow-md hover:shadow-lg transition-all text-left"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-accent/15">
                      <Share2 size={20} className="text-accent" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">
                      Share Your Story
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Help others by sharing your experience and recovery.
                  </p>
                </div>
                <div className="text-accent text-xl flex-shrink-0">→</div>
              </div>
            </button>
          </div>

          {/* Previous Entries Section */}
          <div>
            <button
              onClick={() => setShowEntries(!showEntries)}
              className="flex items-center gap-3 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors mb-6"
            >
              <Clock size={18} />
              <span>Previous Entries ({entries.length})</span>
              {showEntries ? (
                <ChevronUp size={18} />
              ) : (
                <ChevronDown size={18} />
              )}
            </button>

            {showEntries && (
              <div className="space-y-4">
                {loadingEntries ? (
                  <div className="flex justify-center py-8">
                    <Loader2
                      size={20}
                      className="animate-spin text-muted-foreground"
                    />
                  </div>
                ) : entries.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">
                    No entries yet. Start writing to build your journal.
                  </p>
                ) : (
                  entries.map((entry) => (
                    <button
                      key={entry.id}
                      onClick={() => setSelectedEntry(entry)}
                      className="w-full p-6 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md transition-all text-left"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-muted-foreground mb-3">
                            {new Date(entry.createdAt).toLocaleDateString([], {
                              weekday: "short",
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </p>
                          {entry.preview && (
                            <p className="text-sm text-foreground line-clamp-2 leading-relaxed">
                              {entry.preview}
                            </p>
                          )}
                        </div>
                        <div className="flex-shrink-0 text-muted-foreground">
                          →
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
