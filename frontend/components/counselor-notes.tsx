"use client";

import { useState } from "react";
import { counselorService } from "@/services/counselorService";

interface CounselorNotesProps {
  sessionId: string;
}

export default function CounselorNotes({ sessionId }: CounselorNotesProps) {
  const [noteContent, setNoteContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSaveNote = async () => {
    if (!noteContent.trim()) return;
    setSaving(true);
    setSaved(false);

    try {
      await counselorService.submitNote(sessionId, { content: noteContent });
      setSaved(true);
      setNoteContent("");
      // Maybe reload notes history if we had one?
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error("Failed to save note", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-card rounded-2xl shadow-md border border-border p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-foreground flex items-center">
          <span className="p-2 rounded-lg bg-primary/10 mr-3">
            <svg
              className="w-4 h-4 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
          </span>
          Session Notes
        </h3>
        <span className="text-xs text-muted-foreground">
          Private to counselor
        </span>
      </div>

      <div className="flex-1 mb-5">
        <textarea
          className="w-full h-full min-h-48 p-4 rounded-xl border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none text-sm leading-relaxed"
          placeholder="Record clinical observations, key themes, or interventions..."
          value={noteContent}
          onChange={(e) => setNoteContent(e.target.value)}
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="text-sm text-primary font-medium h-5">
          {saved && "Note saved successfully"}
        </div>
        <button
          onClick={handleSaveNote}
          disabled={saving || !noteContent.trim()}
          className="px-5 py-2.5 rounded-xl text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Note"}
        </button>
      </div>
    </div>
  );
}
