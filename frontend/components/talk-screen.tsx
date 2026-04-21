"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Send,
  Flag,
  X,
  AlertCircle,
  Loader2,
  Users,
  Zap,
  MessageCircle,
} from "lucide-react";
import { ChatMatching } from "./chat-matching";
import { chatService } from "@/services/chatService";
import { createChatSocket } from "@/lib/socket";
import { CounselorBooking } from "./counselor-booking";
import type {
  ChatMessage,
  AiChatResponse,
  EscalationEventPayload,
} from "@/services/types";
import type { Socket } from "socket.io-client";

type SupportMode = "peer" | "ai" | "professional" | null;

export function TalkScreen() {
  const [supportMode, setSupportMode] = useState<SupportMode>(null);
  const [activeTab, setActiveTab] = useState<"peer" | "ai">("peer");
  const [inputText, setInputText] = useState("");
  const [isMatching, setIsMatching] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [escalationMessage, setEscalationMessage] = useState<string | null>(
    null,
  );
  const [isWaitingForPeer, setIsWaitingForPeer] = useState(false);

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [roomId, setRoomId] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const assignmentPollRef = useRef<NodeJS.Timeout | null>(null);
  const messagePollRef = useRef<NodeJS.Timeout | null>(null);
  const messageIdsRef = useRef<Set<string>>(new Set());
  const lastMessageTimeRef = useRef<number>(0);
  const isSendingRef = useRef<boolean>(false);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    return () => {
      if (assignmentPollRef.current) {
        clearInterval(assignmentPollRef.current);
        assignmentPollRef.current = null;
      }
      if (messagePollRef.current) {
        clearInterval(messagePollRef.current);
        messagePollRef.current = null;
      }
    };
  }, []);

  const appendMessages = useCallback((incoming: ChatMessage[]) => {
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

  const startAssignmentPolling = useCallback((chatId: string) => {
    if (assignmentPollRef.current) {
      clearInterval(assignmentPollRef.current);
    }

    let attempts = 0;
    assignmentPollRef.current = setInterval(async () => {
      attempts += 1;
      try {
        const token = localStorage.getItem("mc_session_token") || undefined;
        const chat = await chatService.getChat(chatId, { token });
        const hasPeer = chat.participants.some((p) => p.role === "peer");
        if (hasPeer) {
          setIsWaitingForPeer(false);
          if (assignmentPollRef.current) {
            clearInterval(assignmentPollRef.current);
            assignmentPollRef.current = null;
          }
          return;
        }
      } catch {
        // Ignore polling errors; socket events will still update state.
      }

      if (attempts >= 30) {
        if (assignmentPollRef.current) {
          clearInterval(assignmentPollRef.current);
          assignmentPollRef.current = null;
        }
      }
    }, 2000);
  }, []);

  useEffect(() => {
    if (!isConnected || activeTab !== "peer" || !roomId) return;

    const socket = createChatSocket();
    socketRef.current = socket;

    const checkAssignment = async () => {
      try {
        const token = localStorage.getItem("mc_session_token") || undefined;
        const chat = await chatService.getChat(roomId, { token });
        const hasPeer = chat.participants.some((p) => p.role === "peer");
        if (hasPeer) {
          setIsWaitingForPeer(false);
        }
      } catch {
        // Ignore and rely on socket events.
      }
    };

    socket.on("connect", () => {
      socket.emit(
        "chat:join",
        roomId,
        (ack?: { ok: boolean; message?: string }) => {
          if (ack?.ok) {
            void checkAssignment();
          }
        },
      );
    });

    socket.on("message:new", (payload: ChatMessage) => {
      if (payload.senderType !== "anonymous") {
        const normalized =
          "messageId" in payload
            ? { ...payload, id: (payload as { messageId: string }).messageId }
            : payload;
        appendMessages([normalized]);
      }
    });

    socket.on("chat:assigned", () => {
      setIsWaitingForPeer(false);
    });

    socket.on("chat:ended", () => {
      setMessages((prev) => [
        ...prev,
        {
          id: `system-ended-${Date.now()}`,
          senderType: "ai",
          content:
            "The peer has ended the conversation. Thank you for sharing.",
          createdAt: new Date().toISOString(),
        },
      ]);
    });

    socket.on("chat:escalation", (payload: EscalationEventPayload) => {
      setEscalationMessage(payload.message);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isConnected, activeTab, roomId, appendMessages]);

  useEffect(() => {
    if (!isConnected || activeTab !== "peer" || !roomId) {
      return;
    }

    if (messagePollRef.current) {
      clearInterval(messagePollRef.current);
    }

    let stopped = false;
    messagePollRef.current = setInterval(async () => {
      try {
        const token = localStorage.getItem("mc_session_token") || undefined;
        const data = await chatService.getChatMessages(roomId, 50, undefined, {
          token,
        });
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
      if (messagePollRef.current) {
        clearInterval(messagePollRef.current);
        messagePollRef.current = null;
      }
    };
  }, [activeTab, isConnected, roomId]);

  const handleStartChat = async (mode: "peer" | "ai") => {
    setSupportMode(mode);
    setActiveTab(mode);
    setIsMatching(true);
    setEscalationMessage(null);

    try {
      const token = localStorage.getItem("mc_session_token") || undefined;

      if (mode === "peer") {
        const response = await chatService.createChat("peer", { token });
        setRoomId(response.chatId);
        setIsConnected(true);
        setIsWaitingForPeer(true);
        messageIdsRef.current = new Set();
        setMessages([]);
        startAssignmentPolling(response.chatId);
      } else {
        setSessionId(null);
        setIsConnected(true);
        setMessages([
          {
            id: "welcome-ai",
            senderType: "ai",
            content: "Hi, I'm IRA. I'm here to listen and support you. How are you feeling today?",
            createdAt: new Date().toISOString(),
          },
        ]);
      }
    } catch (error) {
      console.error("Failed to start chat", error);
      alert("Failed to connect. Please try again.");
      setSupportMode(null);
    } finally {
      setIsMatching(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || isSending || isSendingRef.current) return;
    
    isSendingRef.current = true;

    // Prevent rapid-fire submissions (minimum 1 second between AI messages)
    if (activeTab === "ai") {
      const now = Date.now();
      const timeSinceLastMessage = now - lastMessageTimeRef.current;
      if (timeSinceLastMessage < 1000) {
        console.log("Rate limiting: Too fast");
        return;
      }
      lastMessageTimeRef.current = now;
    }

    const content = inputText.trim();
    const tempId = Date.now().toString();

    const userMsg: ChatMessage = {
      id: tempId,
      senderType: "anonymous",
      content,
      createdAt: new Date().toISOString(),
    };
    messageIdsRef.current.add(tempId);
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsSending(true);

    try {
      const token = localStorage.getItem("mc_session_token") || undefined;

      if (activeTab === "peer") {
        if (!roomId) throw new Error("No room ID");
        await chatService.sendMessage(roomId, content, { token });
      } else {
        const response: AiChatResponse = await chatService.sendAiMessage(
          {
            sessionId: sessionId || undefined,
            message: content,
            metadata: { locale: "en-US" },
          },
          { token },
        );

        if (!sessionId && response.sessionId) {
          setSessionId(response.sessionId);
        }

        const aiReply: ChatMessage = {
          id: `ai-${Date.now()}`,
          senderType: "ai",
          content: response.reply,
          createdAt: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, aiReply]);

        if (response.riskLevel === "high") {
          setEscalationMessage(
            "We noticed you might need extra support. Crisis resources are available — please reach out if you're in distress.",
          );
        }
      }
    } catch (error: unknown) {
      console.error("Failed to send message:", error);
      const err = error as {
        details?: { message?: string };
        message?: string;
        status?: number;
      };

      let errorMessage = "Failed to send message";

      // Handle rate limit errors (429)
      if (err.status === 429 || err.message?.includes("Too many")) {
        errorMessage =
          "You're sending messages too quickly. Please wait a moment before trying again.";
      }
      // Handle quota exceeded errors
      else if (
        err.message?.includes("quota") ||
        err.message?.includes("Quota")
      ) {
        errorMessage =
          "The AI service is temporarily at capacity. Please try again in a few minutes, or reach out to a crisis hotline if you need immediate support.";
      }
      // Generic error handling
      else {
        errorMessage = err.details?.message || err.message || errorMessage;
      }

      // Show error as an AI message instead of alert for better UX
      const errorMsg: ChatMessage = {
        id: `error-${Date.now()}`,
        senderType: "ai",
        content: errorMessage,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
      isSendingRef.current = false;
    }
  };

  const handleEndChat = () => {
    if (roomId) {
      chatService.endChat(roomId).catch(() => {});
      socketRef.current?.emit("chat:end", roomId);
    }
    socketRef.current?.disconnect();
    socketRef.current = null;
    setIsConnected(false);
    setMessages([]);
    setSessionId(null);
    setRoomId(null);
    setEscalationMessage(null);
    setIsWaitingForPeer(false);
    setSupportMode(null);
    if (assignmentPollRef.current) {
      clearInterval(assignmentPollRef.current);
      assignmentPollRef.current = null;
    }
  };

  // Professional Counselor Booking
  if (supportMode === "professional") {
    return <CounselorBooking onBack={() => setSupportMode(null)} />;
  }

  // Chat Matching Screen
  if (isMatching) {
    return (
      <ChatMatching
        mode={activeTab}
        onMatch={() => {}}
        onCancel={() => {
          setSupportMode(null);
          setIsMatching(false);
        }}
      />
    );
  }

  // Support Selection Screen
  if (!isConnected) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <div className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-12 lg:py-16 pb-24 lg:pb-12">
          {/* Header */}
          <div className="mb-12 lg:mb-16">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold text-foreground leading-tight">
              Talk
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mt-4 max-w-2xl">
              Choose the kind of support that feels right for you.
            </p>
          </div>

          {/* Three Support Options */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 lg:mb-16">
            {/* Peer Support */}
            <button
              onClick={() => handleStartChat("peer")}
              className="p-8 rounded-2xl bg-card border border-border shadow-md hover:shadow-lg transition-shadow text-left"
            >
              <div className="mb-5">
                <div className="p-3 rounded-xl bg-primary/15 w-fit">
                  <Users size={28} className="text-primary" />
                </div>
              </div>
              <h3 className="text-2xl font-semibold text-foreground mb-2">
                Talk to a Peer
              </h3>
              <p className="text-muted-foreground mb-6">
                Connect anonymously with someone who understands what you're
                going through.
              </p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
                  Free
                </span>
                <span className="text-primary font-medium">Start →</span>
              </div>
            </button>

            {/* AI Support */}
            <button
              onClick={() => handleStartChat("ai")}
              className="p-8 rounded-2xl bg-card border border-border shadow-md hover:shadow-lg transition-shadow text-left"
            >
              <div className="mb-5 flex items-center gap-4">
                <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-secondary/25 flex-shrink-0">
                  <img
                    src="/ira-avatar.png"
                    alt="IRA Avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground">Chat with IRA</h3>
                  <p className="text-xs text-secondary font-medium">AI Companion</p>
                </div>
              </div>
              <p className="text-muted-foreground mb-6">
                Instant emotional grounding and coping guidance with IRA, your AI companion.
              </p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-secondary bg-secondary/10 px-3 py-1 rounded-full">
                  Free
                </span>
                <span className="text-secondary font-medium">Start →</span>
              </div>
            </button>

            {/* Professional Counseling */}
            <button
              onClick={() => setSupportMode("professional")}
              className="p-8 rounded-2xl bg-card border border-border shadow-md hover:shadow-lg transition-shadow text-left"
            >
              <div className="mb-5">
                <div className="p-3 rounded-xl bg-accent/15 w-fit">
                  <MessageCircle size={28} className="text-accent" />
                </div>
              </div>
              <h3 className="text-2xl font-semibold text-foreground mb-2">
                Book a Counselor
              </h3>
              <p className="text-muted-foreground mb-6">
                Schedule a session with a licensed mental health professional
                for personalized support.
              </p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-accent bg-accent/10 px-3 py-1 rounded-full">
                  Paid
                </span>
                <span className="text-accent font-medium">View Slots →</span>
              </div>
            </button>
          </div>

          {/* Anonymity Assurance */}
          <div className="mb-12 lg:mb-16 p-8 rounded-2xl bg-primary/8 border border-border">
            <h3 className="font-semibold text-foreground mb-3">
              Your Privacy, Protected
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              You remain completely anonymous in peer and IRA chats. Professional
              counseling sessions are confidential and securely handled
              according to mental health standards.
            </p>
          </div>

          {/* How Support Works */}
          <div className="mb-12 lg:mb-16">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-8">
              How It Works
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <span className="text-lg font-semibold text-primary">1</span>
                </div>
                <p className="text-foreground font-medium">
                  Choose Your Support
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Pick what feels right for you in this moment
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mx-auto mb-4">
                  <span className="text-lg font-semibold text-secondary">
                    2
                  </span>
                </div>
                <p className="text-foreground font-medium">Start Talking</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Begin a conversation or schedule a session
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                  <span className="text-lg font-semibold text-accent">3</span>
                </div>
                <p className="text-foreground font-medium">Get Support</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Professional care can step in if needed
                </p>
              </div>
            </div>
          </div>

          {/* Escalation Note */}
          <div className="p-6 rounded-2xl bg-muted/50 border border-border text-center">
            <p className="text-sm text-muted-foreground">
              If a conversation becomes high-risk, our system ensures
              professional support is prioritized.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Chat Interface
  return (
    <div className="min-h-screen flex flex-col bg-background pb-24 lg:pb-12">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b border-border">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            {supportMode === "ai" && (
              <div className="relative w-9 h-9 rounded-full overflow-hidden border-2 border-secondary/30 flex-shrink-0">
                <img
                  src="/ira-avatar.png"
                  alt="IRA"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div>
              <h1 className="text-xl font-semibold text-foreground">
                {supportMode === "peer" ? "Peer Chat" : "Chat with IRA"}
              </h1>
              {supportMode === "ai" && (
                <p className="text-xs text-secondary font-medium">AI Companion · Always here</p>
              )}
            </div>
          </div>
          <button
            onClick={handleEndChat}
            className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
            aria-label="Exit chat"
          >
            <X size={24} />
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {escalationMessage && (
            <div className="flex gap-3 p-4 rounded-2xl bg-destructive/10 border border-destructive/20">
              <AlertCircle
                size={18}
                className="text-destructive flex-shrink-0 mt-0.5"
              />
              <p className="text-sm text-foreground">{escalationMessage}</p>
            </div>
          )}

          {supportMode === "peer" && isWaitingForPeer && (
            <div className="flex gap-3 p-4 rounded-2xl bg-primary/10 border border-primary/20">
              <AlertCircle
                size={18}
                className="text-primary flex-shrink-0 mt-0.5"
              />
              <p className="text-sm text-foreground">
                Waiting for a peer to accept your request...
              </p>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div
              key={msg.id || idx}
              className={`flex ${msg.senderType === "anonymous" ? "justify-end" : "justify-start"}`}
            >
              {msg.senderType !== "anonymous" && (
                <div className="flex-shrink-0 w-8 h-8 rounded-full overflow-hidden mr-3 mt-1 bg-muted">
                  <img 
                    src={msg.senderType === "ai" ? "/ira-avatar.png" : "/peer-avatar.png"} 
                    alt={msg.senderType}
                    className="w-full h-full object-cover"
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                  />
                  {msg.senderType === "ai" ? null : <Users size={16} className="m-2 text-muted-foreground" />}
                </div>
              )}
              <div
                className={`max-w-xs lg:max-w-md px-5 py-3 rounded-2xl ${
                  msg.senderType === "anonymous"
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-foreground shadow-sm"
                }`}
              >
                <p className="text-sm leading-relaxed">{msg.content}</p>
                <p
                  className={`text-xs mt-2 ${
                    msg.senderType === "anonymous"
                      ? "opacity-70"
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

          {isSending && supportMode === "ai" && (
            <div className="flex justify-start">
              <div className="px-5 py-3 rounded-2xl bg-card border border-border shadow-sm">
                <Loader2
                  size={18}
                  className="animate-spin text-muted-foreground"
                />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="px-6 py-4 bg-background border-t border-border">
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-3">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder={
                supportMode === "peer" && isWaitingForPeer
                  ? "Waiting for a peer to join..."
                  : "Type your message..."
              }
              className="flex-1 px-4 py-3 rounded-xl bg-card border border-border text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              disabled={supportMode === "peer" && isWaitingForPeer}
            />
            <button
              onClick={handleSendMessage}
              disabled={
                !inputText.trim() ||
                isSending ||
                (supportMode === "peer" && isWaitingForPeer)
              }
              className="p-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50 flex-shrink-0"
              aria-label="Send message"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
