"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  MessageCircle,
  Users,
  BookOpen,
  LogOut,
  Loader2,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";
import { peerDashboardService } from "@/services/peerDashboardService";
import { createPeerSocket } from "@/lib/socket";
import { usePeerAuth } from "@/context/PeerAuthContext";
import type {
  PeerDashboardResponse,
  PeerActiveChat,
  TrainingResource,
  PeerAvailabilityStatus,
  ChatOfferPayload,
} from "@/services/types";
import type { Socket } from "socket.io-client";

interface PeerDashboardProps {
  onOpenChat: (chatId: string) => void;
}

export function PeerDashboard({ onOpenChat }: PeerDashboardProps) {
  const { logout } = usePeerAuth();
  const [dashboard, setDashboard] = useState<PeerDashboardResponse | null>(
    null,
  );
  const [activeChats, setActiveChats] = useState<PeerActiveChat[]>([]);
  const [resources, setResources] = useState<TrainingResource[]>([]);
  const [availability, setAvailability] =
    useState<PeerAvailabilityStatus>("offline");
  const [loading, setLoading] = useState(true);
  const [togglingAvailability, setTogglingAvailability] = useState(false);
  const [chatOffer, setChatOffer] = useState<ChatOfferPayload | null>(null);
  const [offerCountdown, setOfferCountdown] = useState(0);
  const socketRef = useRef<Socket | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [dashData, chatsData, resourcesData, availData] =
        await Promise.allSettled([
          peerDashboardService.getDashboard(),
          peerDashboardService.getActiveChats(),
          peerDashboardService.getTrainingResources(),
          peerDashboardService.getAvailabilityStatus(),
        ]);

      if (dashData.status === "fulfilled") setDashboard(dashData.value);
      if (chatsData.status === "fulfilled")
        setActiveChats(chatsData.value.chats || []);
      if (resourcesData.status === "fulfilled")
        setResources(resourcesData.value.resources || []);
      if (availData.status === "fulfilled")
        setAvailability(availData.value.status);
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Socket for chat offers
  useEffect(() => {
    const socket = createPeerSocket();
    socketRef.current = socket;

    socket.on("chat:offer", (payload: ChatOfferPayload) => {
      setChatOffer(payload);
      setOfferCountdown(payload.expiresIn);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  // Countdown timer for chat offers
  useEffect(() => {
    if (!chatOffer || offerCountdown <= 0) return;
    const timer = setInterval(() => {
      setOfferCountdown((prev) => {
        if (prev <= 1) {
          setChatOffer(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [chatOffer, offerCountdown]);

  const handleAcceptOffer = () => {
    if (!chatOffer) return;
    socketRef.current?.emit(
      "chat:offer:accept",
      { chatId: chatOffer.chatId },
      (ack?: { ok: boolean; message?: string }) => {
        if (ack?.ok) {
          onOpenChat(chatOffer.chatId);
          setChatOffer(null);
          return;
        }
        alert(
          ack?.message || "Unable to accept the chat yet. Please try again.",
        );
      },
    );
  };

  const handleDeclineOffer = () => {
    if (!chatOffer) return;
    socketRef.current?.emit("chat:offer:decline", { chatId: chatOffer.chatId });
    setChatOffer(null);
  };

  const toggleAvailability = async () => {
    setTogglingAvailability(true);
    const newStatus: PeerAvailabilityStatus =
      availability === "available" ? "busy" : "available";
    try {
      const result = await peerDashboardService.setAvailability({
        status: newStatus,
      });
      setAvailability(result.status);
    } catch (error) {
      console.error("Failed to update availability:", error);
    } finally {
      setTogglingAvailability(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Chat Offer Modal */}
      {chatOffer && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-6">
          <div className="bg-card rounded-3xl p-6 max-w-sm w-full shadow-xl space-y-4 animate-in fade-in border border-border">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <MessageCircle size={24} className="text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">
                  New Chat Request
                </h3>
                <p className="text-sm text-muted-foreground">
                  Someone needs support
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <div className="w-16 h-16 rounded-full border-4 border-primary/40 flex items-center justify-center">
                <span className="text-2xl font-bold text-foreground">
                  {offerCountdown}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleDeclineOffer}
                className="flex-1 py-3 rounded-full border border-border text-muted-foreground font-medium hover:bg-muted transition-colors"
              >
                Decline
              </button>
              <button
                onClick={handleAcceptOffer}
                className="flex-1 py-3 rounded-full bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="px-4 md:px-6 lg:px-8 pt-8 md:pt-12 pb-6 bg-muted/40 border-b border-border">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl md:text-4xl font-semibold text-foreground">
              Peer Dashboard
            </h1>
            <button
              onClick={logout}
              className="p-2 rounded-full bg-card border border-border hover:bg-muted transition-colors"
              aria-label="Logout"
            >
              <LogOut size={20} className="text-foreground" />
            </button>
          </div>

          {/* Availability Toggle */}
          <div className="flex items-center justify-between bg-card rounded-2xl p-4 border border-border shadow-sm">
            <div>
              <p className="font-medium text-foreground">Your Status</p>
              <p className="text-sm text-muted-foreground capitalize">
                {availability}
              </p>
            </div>
            <button
              onClick={toggleAvailability}
              disabled={togglingAvailability}
              className={`w-14 h-8 rounded-full transition-colors flex items-center p-1 ${
                availability === "available"
                  ? "bg-primary/20 justify-end"
                  : "bg-muted justify-start"
              }`}
            >
              {togglingAvailability ? (
                <Loader2
                  size={16}
                  className="animate-spin mx-auto text-primary"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-card shadow-sm border border-border" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 lg:px-8 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Stats Grid */}
          {dashboard && (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-card border border-border shadow-sm">
                <p className="text-3xl font-bold text-foreground">
                  {dashboard.currentChats}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Active Chats
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-card border border-border shadow-sm">
                <p className="text-3xl font-bold text-foreground">
                  {dashboard.maxConcurrentChats}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Max Capacity
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-card border border-border shadow-sm col-span-2 lg:col-span-1">
                <div className="flex items-center gap-2">
                  {dashboard.canReceiveMoreChats ? (
                    <CheckCircle size={18} className="text-primary" />
                  ) : (
                    <XCircle size={18} className="text-destructive" />
                  )}
                  <p className="text-sm font-medium text-foreground">
                    {dashboard.canReceiveMoreChats
                      ? "Can receive more chats"
                      : "At capacity — no new chats"}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Active Chats */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
              <MessageCircle size={14} />
              Active Chats
            </h2>
            {activeChats.length === 0 ? (
              <div className="p-5 rounded-2xl bg-card border border-border shadow-sm text-center">
                <p className="text-sm text-muted-foreground">
                  No active chats right now
                </p>
              </div>
            ) : (
              activeChats.map((chat) => (
                <button
                  key={chat.chatId}
                  onClick={() => onOpenChat(chat.chatId)}
                  className="w-full p-5 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md transition-all text-left flex items-center gap-4"
                >
                  <div className="w-10 h-10 rounded-full bg-secondary/15 flex items-center justify-center">
                    <MessageCircle size={18} className="text-secondary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Chat Session</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Clock size={12} className="text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">
                        Started{" "}
                        {new Date(chat.startedAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Training Resources */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
              <BookOpen size={14} />
              Training Resources
            </h2>
            {resources.length === 0 ? (
              <p className="text-sm text-muted-foreground p-4">
                No training resources available
              </p>
            ) : (
              resources.map((resource) => (
                <a
                  key={resource.id}
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-5 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-primary/10">
                        <BookOpen size={18} className="text-primary" />
                      </div>
                      <p className="font-medium text-foreground">
                        {resource.title}
                      </p>
                    </div>
                    <ExternalLink size={16} className="text-muted-foreground" />
                  </div>
                </a>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
