"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertCircle, Flag, Send, X } from "lucide-react";
import { chatService } from "@/services/chatService";
import type { ChatMessage } from "@/services/types";
import { createChatSocket } from "@/lib/socket";
import type { Socket } from "socket.io-client";

type ChatStatus = "active" | "ended" | "blocked";

type UiMessage = ChatMessage & { localOnly?: boolean };

export default function ChatPage() {
  const params = useParams();
  const chatId = params.chatId as string;
  const router = useRouter();
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<ChatStatus>("active");
  const [loading, setLoading] = useState(true);
  const socketRef = useRef<Socket | null>(null);

  const isBlocked = status === "blocked";
  const isEnded = status === "ended";

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const response = await chatService.getChatMessages(chatId, 20);
        if (!mounted) return;
        setMessages(response.messages);
      } catch {
        if (!mounted) return;
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      mounted = false;
    };
  }, [chatId]);

  useEffect(() => {
    const socket = createChatSocket();
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join-chat", chatId);
    });

    socket.on("message:new", (payload: ChatMessage) => {
      const normalized =
        "messageId" in payload
          ? { ...payload, id: (payload as { messageId: string }).messageId }
          : payload;
      setMessages((prev) => [...prev, normalized]);
    });

    socket.on("chat:ended", () => {
      setStatus("ended");
    });

    socket.on("chat:blocked", () => {
      setStatus("blocked");
      setMessages((prev) => [
        ...prev,
        {
          id: `system-${Date.now()}`,
          senderType: "ai",
          content: "This chat was paused for safety.",
          createdAt: new Date().toISOString(),
          localOnly: true,
        },
      ]);
    });

    socket.on("disconnect", () => {
      // Socket will auto-reconnect; no UI changes required.
    });

    return () => {
      socket.disconnect();
    };
  }, [chatId]);

  const sendDisabled = isBlocked || isEnded || input.trim().length === 0;

  const handleSend = async () => {
    if (sendDisabled) {
      return;
    }
    const content = input.trim();
    setInput("");

    try {
      await chatService.sendMessage(chatId, content);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `local-${Date.now()}`,
          senderType: "user",
          content,
          createdAt: new Date().toISOString(),
          localOnly: true,
        },
      ]);
    }
  };

  const bannerMessage = useMemo(() => {
    if (isBlocked) {
      return "This chat is temporarily blocked for safety.";
    }
    if (isEnded) {
      return "This chat has ended.";
    }
    return "If you need immediate help, please contact a crisis hotline";
  }, [isBlocked, isEnded]);

  return (
    <div className="min-h-screen flex flex-col bg-background pb-24">
      <div className="px-6 pt-6 pb-4 border-b border-border">
        <h1 className="text-3xl font-semibold text-foreground mb-4">Talk</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
        {loading ? null : (
          <div className="flex gap-3 p-4 rounded-2xl bg-accent/10 border border-accent/20">
            <AlertCircle
              size={18}
              className="text-accent flex-shrink-0 mt-0.5"
            />
            <div>
              <p className="text-sm font-medium text-foreground">
                Safety First
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {bannerMessage}
              </p>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.senderType === "anonymous" || msg.senderType === "user"
                ? "justify-end"
                : "justify-start"
            }`}
          >

            <div
              className={`max-w-xs px-4 py-3 rounded-3xl ${
                msg.senderType === "anonymous" || msg.senderType === "user"
                  ? "bg-primary text-primary-foreground rounded-br-lg"
                  : "bg-card border border-border text-foreground rounded-bl-lg shadow-sm"
              }`}
            >
              <p className="text-sm leading-relaxed">{msg.content}</p>
              <p
                className={`text-xs mt-2 ${
                  msg.senderType === "anonymous" || msg.senderType === "user"
                    ? "opacity-60"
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
        ))}
      </div>

      <div className="px-6 py-4 border-t border-border flex gap-2 justify-center">
        <button
          className="p-2 rounded-full hover:bg-muted/50 transition-colors text-muted-foreground hover:text-foreground"
          aria-label="Report conversation"
        >
          <Flag size={20} />
        </button>
        <button
          className="p-2 rounded-full hover:bg-muted/50 transition-colors text-muted-foreground hover:text-destructive"
          aria-label="Exit chat"
          onClick={() => router.push("/")}
        >
          <X size={20} />
        </button>
      </div>

      <div className="px-6 py-4 bg-card border-t border-border">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isBlocked ? "Chat is blocked" : "Type your message..."}
            className="flex-1 px-4 py-3 rounded-full bg-muted border border-border text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            disabled={isBlocked || isEnded}
          />
          <button
            className="p-3 rounded-full bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
            aria-label="Send message"
            onClick={handleSend}
            disabled={sendDisabled}
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
