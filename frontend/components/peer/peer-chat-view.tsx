"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  ArrowLeft,
  Send,
  AlertTriangle,
  Lock,
  Loader2,
  FileText,
  CheckCircle,
  X,
} from "lucide-react";
import { peerDashboardService } from "@/services/peerDashboardService";
import { createPeerChatSocket } from "@/lib/socket";
import type {
  PeerChatMessage,
  RiskAlertPayload,
  ChatLockedPayload,
} from "@/services/types";
import type { Socket } from "socket.io-client";

interface PeerChatViewProps {
  chatId: string;
  onBack: () => void;
}

export function PeerChatView({ chatId, onBack }: PeerChatViewProps) {
  const [messages, setMessages] = useState<PeerChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [riskAlert, setRiskAlert] = useState<RiskAlertPayload | null>(null);
  const [locked, setLocked] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);
  const [chatEnded, setChatEnded] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const joinRetryRef = useRef<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageIdsRef = useRef<Set<string>>(new Set());

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    return () => {
      if (joinRetryRef.current) {
        clearTimeout(joinRetryRef.current);
        joinRetryRef.current = null;
      }
    };
  }, []);

  const appendMessages = useCallback((incoming: PeerChatMessage[]) => {
    if (incoming.length === 0) {
      return;
    }

    setMessages((prev) => {
      const next = [...prev];
      for (const message of incoming) {
        if (!message.id || messageIdsRef.current.has(message.id)) {
          continue;
        }
        messageIdsRef.current.add(message.id);
        next.push(message);
      }
      return next;
    });
  }, []);

  // Load message history
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await peerDashboardService.getChatMessages(chatId);
        if (!mounted) return;
        const initial = data.messages || [];
        messageIdsRef.current = new Set(initial.map((msg) => msg.id));
        setMessages(initial);
      } catch {
        // silently fail
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [chatId]);

  useEffect(() => {
    if (chatEnded) {
      return;
    }

    let stopped = false;
    const interval = setInterval(async () => {
      try {
        const data = await peerDashboardService.getChatMessages(chatId);
        if (stopped) return;
        const nextMessages = data.messages || [];
        messageIdsRef.current = new Set(nextMessages.map((msg) => msg.id));
        setMessages(nextMessages);
      } catch {
        // Ignore polling errors.
      }
    }, 2000);

    return () => {
      stopped = true;
      clearInterval(interval);
    };
  }, [chatId, chatEnded, appendMessages]);

  // Socket for real-time messaging
  useEffect(() => {
    const socket = createPeerChatSocket();
    socketRef.current = socket;

    const attemptJoin = (triesLeft: number) => {
      socket.emit(
        "chat:join",
        { chatId },
        (ack?: { ok: boolean; message?: string }) => {
          if (ack?.ok) {
            return;
          }
          if (triesLeft <= 0) {
            console.warn("Peer chat join failed:", ack?.message || "unknown");
            return;
          }
          joinRetryRef.current = setTimeout(() => {
            attemptJoin(triesLeft - 1);
          }, 800);
        },
      );
    };

    if (socket.connected) {
      attemptJoin(5);
    }

    socket.on("connect", () => {
      attemptJoin(5);
    });

    socket.on("chat:message:new", (payload: PeerChatMessage) => {
      if (payload.senderType !== "peer") {
        appendMessages([payload]);
      }
    });

    socket.on("chat:ended", () => {
      setChatEnded(true);
    });

    socket.on("chat:risk:alert", (payload: RiskAlertPayload) => {
      setRiskAlert(payload);
    });

    socket.on("chat:locked", (payload: ChatLockedPayload) => {
      setLocked(payload.reason);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [chatId]);

  const handleSend = async () => {
    if (!input.trim() || sending || locked || chatEnded) return;
    const content = input.trim();
    setInput("");
    setSending(true);

    // Optimistic add
    const tempMsg: PeerChatMessage = {
      id: `temp-${Date.now()}`,
      senderType: "peer",
      content,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempMsg]);

    try {
      socketRef.current?.emit("chat:message:send", { chatId, content });
    } catch {
      // message was already added optimistically
    } finally {
      setSending(false);
    }
  };

  const handleEndChat = async () => {
    try {
      await peerDashboardService.endChat(chatId);
      socketRef.current?.emit("chat:end", { chatId });
      setChatEnded(true);
    } catch {
      console.error("Failed to end chat");
    }
  };

  const handleSaveNotes = async () => {
    if (!notes.trim()) return;
    setSavingNotes(true);
    setNotesSaved(false);
    try {
      await peerDashboardService.saveNotes(chatId, { notes: notes.trim() });
      setNotesSaved(true);
      setTimeout(() => setNotesSaved(false), 3000);
    } catch {
      alert("Failed to save notes. Please try again.");
    } finally {
      setSavingNotes(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="px-4 md:px-6 lg:px-8 pt-6 pb-4 border-b border-border bg-muted/40">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-full bg-card border border-border hover:bg-muted transition-colors"
            aria-label="Back"
          >
            <ArrowLeft size={20} className="text-foreground" />
          </button>
          <div className="flex-1">
            <h2 className="font-semibold text-foreground">Peer Chat</h2>
            <p className="text-xs text-muted-foreground">
              {chatEnded ? "Chat ended" : locked ? "Chat locked" : "Active"}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowNotes(!showNotes)}
              className={`p-2 rounded-full transition-colors ${
                showNotes
                  ? "bg-primary/15 text-primary"
                  : "hover:bg-muted text-muted-foreground"
              }`}
              aria-label="Session notes"
            >
              <FileText size={18} />
            </button>
            {!chatEnded && (
              <button
                onClick={handleEndChat}
                className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-destructive transition-colors"
                aria-label="End chat"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Risk Alert */}
      {riskAlert && (
        <div className="mx-4 md:mx-6 lg:mx-8 mt-4">
          <div className="max-w-5xl mx-auto flex gap-3 p-4 rounded-2xl bg-destructive/10 border border-destructive/20">
            <AlertTriangle
              size={18}
              className="text-destructive flex-shrink-0 mt-0.5"
            />
            <div>
              <p className="text-sm font-semibold text-foreground">
                Risk Level: {riskAlert.level}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {riskAlert.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Locked Banner */}
      {locked && (
        <div className="mx-4 md:mx-6 lg:mx-8 mt-4">
          <div className="max-w-5xl mx-auto flex gap-3 p-4 rounded-2xl bg-muted border border-border">
            <Lock
              size={18}
              className="text-muted-foreground flex-shrink-0 mt-0.5"
            />
            <p className="text-sm text-muted-foreground">{locked}</p>
          </div>
        </div>
      )}

      {/* Notes Panel */}
      {showNotes && (
        <div className="mx-4 md:mx-6 lg:mx-8 mt-4">
          <div className="max-w-5xl mx-auto p-4 rounded-2xl bg-card border border-border shadow-sm space-y-3">
            <h3 className="font-semibold text-foreground text-sm">
              Session Notes
            </h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add session notes here..."
              className="w-full h-24 p-3 rounded-xl bg-background border border-border text-foreground text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
            <button
              onClick={handleSaveNotes}
              disabled={!notes.trim() || savingNotes}
              className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-50 flex items-center gap-2"
            >
              {savingNotes ? (
                <Loader2 size={14} className="animate-spin" />
              ) : notesSaved ? (
                <CheckCircle size={14} />
              ) : (
                <FileText size={14} />
              )}
              {savingNotes ? "Saving..." : notesSaved ? "Saved!" : "Save Notes"}
            </button>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 lg:px-8 py-6 space-y-4">
        <div className="max-w-5xl mx-auto space-y-4">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2
                size={24}
                className="animate-spin text-muted-foreground"
              />
            </div>
          ) : messages.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">
              No messages yet. The user will send the first message.
            </p>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={msg.id || idx}
                className={`flex ${msg.senderType === "peer" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-xs px-4 py-3 rounded-3xl ${
                    msg.senderType === "peer"
                      ? "bg-primary text-primary-foreground rounded-br-lg"
                      : "bg-card border border-border text-foreground rounded-bl-lg shadow-sm"
                  }`}
                >
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                  <p
                    className={`text-xs mt-2 ${
                      msg.senderType === "peer"
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground"
                    }`}
                  >
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      {!chatEnded && !locked && (
        <div className="px-4 md:px-6 lg:px-8 py-4 bg-muted/40 border-t border-border">
          <div className="max-w-5xl mx-auto flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Type your message..."
              className="flex-1 px-4 py-3 rounded-full bg-background border border-border text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || sending}
              className="p-3 rounded-full bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
              aria-label="Send"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Chat Ended Footer */}
      {chatEnded && (
        <div className="px-4 md:px-6 lg:px-8 py-4 bg-muted/40 border-t border-border text-center">
          <p className="text-sm text-muted-foreground">
            This chat has ended.{" "}
            <button
              onClick={onBack}
              className="text-primary font-medium hover:underline"
            >
              Return to dashboard
            </button>
          </p>
        </div>
      )}
    </div>
  );
}
