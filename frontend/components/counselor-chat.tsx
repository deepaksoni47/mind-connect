"use client";

import { useEffect, useState, useRef } from "react";
import { Socket } from "socket.io-client";
import { createCounselorSocket } from "@/lib/socket";
import { CounselorSessionMessage } from "@/services/types";
import { counselorService } from "@/services/counselorService";
import { format } from "date-fns";

interface CounselorChatProps {
  sessionId: string;
}

export default function CounselorChat({ sessionId }: CounselorChatProps) {
  const [messages, setMessages] = useState<CounselorSessionMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [socket, setSocket] = useState<Socket | null>(null);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load history
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await counselorService.getSessionMessages(sessionId);
        setMessages(response.messages);
      } catch (error) {
        console.error("Failed to load message history", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [sessionId]);

  // Connect socket
  useEffect(() => {
    const newSocket = createCounselorSocket();

    newSocket.on("connect", () => {
      console.log("Counselor socket connected");
      newSocket.emit("session:join", { sessionId });
    });

    newSocket.on("session:message:new", (message: CounselorSessionMessage) => {
      setMessages((prev) => [...prev, message]);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [sessionId]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !socket) return;

    const content = inputValue.trim();
    // Optimistic update? Better wait for server ack usually, but for chat feels better instant.
    // However, the server broadcasts the message back. If we add it here, we might duplicate.
    // Let's rely on server broadcast for now to ensure consistency.

    socket.emit("session:message:send", { sessionId, content });
    setInputValue("");
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Loading chat history...
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[620px] lg:h-[720px] bg-card rounded-2xl shadow-md border border-border">
      <div className="flex-1 overflow-y-auto p-5 lg:p-6 space-y-4">
        {messages.map((msg, index) => {
          const isMe = msg.senderType === "counselor";
          const isSystem = msg.senderType === "system";

          if (isSystem) {
            return (
              <div
                key={msg.messageId || index}
                className="flex justify-center my-4"
              >
                <span className="bg-muted text-muted-foreground text-xs px-3 py-1 rounded-full">
                  {msg.content}
                </span>
              </div>
            );
          }

          return (
            <div
              key={msg.messageId || index}
              className={`flex ${isMe ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                  isMe
                    ? "bg-primary text-primary-foreground rounded-tr-none"
                    : "bg-muted text-foreground rounded-tl-none"
                }`}
              >
                <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                <p
                  className={`text-[10px] mt-1 ${
                    isMe
                      ? "text-primary-foreground/70"
                      : "text-muted-foreground"
                  }`}
                >
                  {format(new Date(msg.createdAt), "h:mm a")}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <form
        onSubmit={handleSendMessage}
        className="p-4 lg:p-5 border-t border-border bg-muted/40 rounded-b-2xl flex gap-3"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
        />
        <button
          type="submit"
          disabled={!inputValue.trim()}
          className="bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Send
        </button>
      </form>
    </div>
  );
}
