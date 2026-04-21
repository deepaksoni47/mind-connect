"use client";

import {
  Lock,
  Shield,
  Trash2,
  LogOut,
  AlertCircle,
  ChevronRight,
  ChevronDown,
  Loader2,
  Eye,
  Clock,
  FileText,
  Bell,
  Download,
  RotateCw,
} from "lucide-react";
import { useState, useEffect } from "react";
import { CrisisResources } from "./crisis-resources";
import { useAuth } from "@/context/AuthContext";
import { chatService } from "@/services/chatService";
import { useRouter } from "next/navigation";

export function ProfileScreen() {
  const { logout, username, anonymousId, role } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const [showCrisisResources, setShowCrisisResources] = useState(false);
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({
    sessions: false,
    stories: false,
  });

  const [upcomingSessions, setUpcomingSessions] = useState<
    Array<{ sessionId: string; scheduledAt?: string }>
  >([]);
  const router = useRouter();

  useEffect(() => {
    async function loadSessions() {
      try {
        const token = localStorage.getItem("mc_session_token") || undefined;
        let response;
        if (token) {
          response = await chatService.getUserUpcomingSessions({ token });
        } else {
          response = await chatService.getUserUpcomingSessions();
        }
        setUpcomingSessions(response.sessions);
      } catch (err) {
        console.error("Failed to load upcoming sessions", err);
      }
    }
    loadSessions();
  }, []);

  // Toggle section expansion
  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Logout failed. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const sessionHistory = [
    { date: "Feb 18, 2025", type: "Peer Chat", duration: "23 min" },
    { date: "Feb 16, 2025", type: "AI Support", duration: "5 min" },
    { date: "Feb 14, 2025", type: "Peer Chat", duration: "18 min" },
  ];
  const publishedStories = [
    {
      id: "1",
      title: "Finding Peace in Small Moments",
      status: "published",
    },
  ];
  const draftStories: any[] = [];

  if (showCrisisResources) {
    return <CrisisResources onBack={() => setShowCrisisResources(false)} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background pb-24 lg:pb-12">
      {/* Header */}
      <div className="px-4 md:px-6 lg:px-8 pt-8 md:pt-12 pb-6 md:pb-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-5xl md:text-6xl lg:text-6xl font-semibold text-foreground leading-tight">
            Profile
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mt-4">
            Manage your privacy, sessions, and support preferences.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 lg:px-8 py-6 md:py-8">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Identity & Anonymity */}
          <section className="p-8 rounded-2xl bg-card border border-border shadow-md">
            <h2 className="text-lg font-semibold text-foreground mb-6">
              Identity & Anonymity
            </h2>
            <div className="space-y-5">
              {/* Username */}
              {role !== "anonymous" && username && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                    Your Username
                  </p>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border">
                    <span className="text-sm font-medium text-foreground">
                      {username}
                    </span>
                  </div>
                </div>
              )}

              {/* Anonymous ID */}
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                  Your Anonymous ID
                </p>
                <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border">
                  <code className="text-sm font-mono text-foreground">
                    {anonymousId || "anon_loading..."}
                  </code>
                  <button 
                    onClick={() => {
                      if (anonymousId) navigator.clipboard.writeText(anonymousId);
                    }}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Copy
                  </button>
                </div>
              </div>

              {/* Anonymity Status */}
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                  Anonymity Status
                </p>
                <div className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-primary/10 border border-primary/20">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                  <span className="text-sm font-medium text-primary">
                    {role === "user" ? "Private Identity Enabled" : "Role-based visibility"}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Peer Recruitment */}
          {role === "user" && (
            <section className="p-8 rounded-2xl bg-primary/5 border border-primary/20 shadow-sm overflow-hidden relative">
              <div className="relative z-10">
                <h2 className="text-lg font-semibold text-foreground mb-4">
                  Support Your Peers
                </h2>
                <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                  Help others on their journey. Become a Peer Support volunteer and make a difference in someone's life today.
                </p>
                <button
                  onClick={() => router.push("/peer-apply")}
                  className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium shadow-lg hover:bg-primary/90 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  Become a Peer
                </button>
              </div>
              <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
                <Shield size={160} className="text-primary" />
              </div>
            </section>
          )}

          {/* Active Support */}
          <section className="p-8 rounded-2xl bg-card border border-border shadow-md">
            <h2 className="text-lg font-semibold text-foreground mb-6">
              Active Support
            </h2>
            <div className="space-y-4 text-muted-foreground">
              {upcomingSessions.length === 0 ? (
                <>
                  <div className="flex items-center gap-3 text-sm">
                    <Eye size={16} className="flex-shrink-0" />
                    <p>No active peer chats at the moment</p>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Clock size={16} className="flex-shrink-0" />
                    <p>No upcoming counselor sessions</p>
                  </div>
                </>
              ) : (
                upcomingSessions.map((session) => (
                  <div
                    key={session.sessionId}
                    className="flex items-center justify-between p-4 rounded-xl bg-primary/10 border border-primary/20 text-foreground"
                  >
                    <div className="flex items-center gap-3">
                      <Clock size={16} className="text-primary flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold">
                          Counselor Session
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {session.scheduledAt
                            ? new Date(session.scheduledAt).toLocaleString()
                            : "Scheduled"}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        router.push(`/chat/${session.sessionId}?type=counselor`)
                      }
                      className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-full shadow hover:bg-primary/90 transition-colors"
                    >
                      Join Session
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Session History */}
          <section className="p-8 rounded-2xl bg-card border border-border shadow-md">
            <button
              onClick={() => toggleSection("sessions")}
              className="w-full flex items-center justify-between mb-6"
            >
              <h2 className="text-lg font-semibold text-foreground">
                Session History
              </h2>
              <ChevronDown
                size={20}
                className={`text-muted-foreground transition-transform duration-200 ${
                  expandedSections.sessions ? "rotate-180" : ""
                }`}
              />
            </button>

            {expandedSections.sessions && (
              <div className="space-y-3">
                {sessionHistory.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    No session history yet
                  </p>
                ) : (
                  sessionHistory.map((session, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border"
                    >
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {session.type}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {session.date}
                        </p>
                      </div>
                      <p className="text-xs font-medium text-muted-foreground">
                        {session.duration}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}
          </section>

          {/* Journal Settings */}
          <section className="p-8 rounded-2xl bg-card border border-border shadow-md">
            <h2 className="text-lg font-semibold text-foreground mb-6">
              Journal Settings
            </h2>
            <div className="space-y-5">
              {/* Journal Status */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-foreground">
                    Journal Encryption
                  </p>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span className="text-xs font-medium text-primary">
                      Enabled
                    </span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Your journal entries are encrypted and only visible to you
                </p>
              </div>

              {/* AI Reflection Toggle */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    AI Reflections
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Get gentle AI feedback on entries
                  </p>
                </div>
                <button className="w-12 h-7 rounded-full bg-primary/20 flex items-center justify-end p-1 transition-colors hover:bg-primary/30">
                  <div className="w-5 h-5 rounded-full bg-primary" />
                </button>
              </div>

              {/* Export & Delete */}
              <div className="grid grid-cols-2 gap-3">
                <button className="py-3 px-4 rounded-xl border border-border text-foreground hover:bg-muted transition-colors font-medium text-sm flex items-center justify-center gap-2">
                  <Download size={16} />
                  Export Journal
                </button>
                <button className="py-3 px-4 rounded-xl border border-destructive/30 text-destructive hover:bg-destructive/10 transition-colors font-medium text-sm flex items-center justify-center gap-2">
                  <Trash2 size={16} />
                  Delete Journal
                </button>
              </div>
            </div>
          </section>

          {/* Public Stories */}
          <section className="p-8 rounded-2xl bg-card border border-border shadow-md">
            <button
              onClick={() => toggleSection("stories")}
              className="w-full flex items-center justify-between mb-6"
            >
              <h2 className="text-lg font-semibold text-foreground">
                Public Stories
              </h2>
              <ChevronDown
                size={20}
                className={`text-muted-foreground transition-transform duration-200 ${
                  expandedSections.stories ? "rotate-180" : ""
                }`}
              />
            </button>

            {expandedSections.stories && (
              <div className="space-y-4">
                {/* Published */}
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                    Published ({publishedStories.length})
                  </p>
                  {publishedStories.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No published stories
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {publishedStories.map((story) => (
                        <button
                          key={story.id}
                          className="w-full p-4 rounded-xl bg-muted/50 border border-border hover:border-primary/50 text-left transition-colors"
                        >
                          <p className="text-sm font-medium text-foreground">
                            {story.title}
                          </p>
                          <p className="text-xs text-primary mt-1">Published</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Drafts */}
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                    Drafts ({draftStories.length})
                  </p>
                  {draftStories.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No draft stories
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {draftStories.map((story) => (
                        <div
                          key={story.id}
                          className="p-4 rounded-xl bg-muted/50 border border-border"
                        >
                          <p className="text-sm font-medium text-foreground">
                            {story.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Draft
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Notifications & Preferences */}
          <section className="p-8 rounded-2xl bg-card border border-border shadow-md">
            <h2 className="text-lg font-semibold text-foreground mb-6">
              Notifications & Preferences
            </h2>
            <div className="space-y-4">
              {[
                {
                  title: "Session Reminders",
                  description: "Get reminders for upcoming sessions",
                  enabled: true,
                },
                {
                  title: "Peer Availability",
                  description: "Notify when peers are available",
                  enabled: true,
                },
                {
                  title: "Crisis Alerts",
                  description: "Emergency escalation notifications",
                  enabled: true,
                },
              ].map((pref, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {pref.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {pref.description}
                    </p>
                  </div>
                  <button
                    className={`w-12 h-7 rounded-full flex items-center ${
                      pref.enabled
                        ? "bg-primary/20 justify-end"
                        : "bg-muted justify-start"
                    } p-1 transition-colors hover:opacity-80`}
                  >
                    <div className="w-5 h-5 rounded-full bg-white" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Privacy & Data Control */}
          <section className="p-8 rounded-2xl bg-card border border-border shadow-md">
            <h2 className="text-lg font-semibold text-foreground mb-6">
              Privacy & Data Control
            </h2>
            <div className="space-y-4">
              {/* Encryption Notice */}
              <div className="p-4 rounded-xl bg-primary/8 border border-border">
                <p className="text-sm text-foreground">
                  All your personal data, journal entries, and conversations are
                  end-to-end encrypted. MindConnect cannot access your content.
                </p>
              </div>

              {/* Download Data */}
              <button className="w-full py-3 px-4 rounded-xl border border-border text-foreground hover:bg-muted transition-colors font-medium flex items-center justify-center gap-2 text-sm">
                <Download size={16} />
                Download My Data
              </button>

              {/* AI Data Consent */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    AI Data Usage
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Help improve AI features (anonymous)
                  </p>
                </div>
                <button className="w-12 h-7 rounded-full bg-primary/20 flex items-center justify-end p-1 transition-colors hover:bg-primary/30">
                  <div className="w-5 h-5 rounded-full bg-primary" />
                </button>
              </div>

              {/* Delete Account */}
              <button className="w-full py-3 px-4 rounded-xl border border-destructive/30 text-destructive hover:bg-destructive/10 transition-colors font-medium flex items-center justify-center gap-2 text-sm">
                <Trash2 size={16} />
                Delete My Account
              </button>
            </div>
          </section>

          {/* Security */}
          <section className="p-8 rounded-2xl bg-card border border-border shadow-md">
            <h2 className="text-lg font-semibold text-foreground mb-6">
              Security
            </h2>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full py-3 px-4 rounded-xl border border-border text-foreground hover:bg-muted transition-colors font-medium flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              {loggingOut ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <LogOut size={16} />
              )}
              Logout
            </button>
          </section>

          {/* Crisis Support */}
          <section className="p-8 rounded-2xl bg-destructive/8 border border-destructive/20">
            <div className="flex items-start gap-3 mb-4">
              <AlertCircle size={20} className="text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <h2 className="text-lg font-semibold text-foreground">
                  In Crisis?
                </h2>
                <p className="text-sm text-muted-foreground mt-2">
                  If you're in immediate danger, please contact emergency
                  services.
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowCrisisResources(true)}
              className="w-full py-3 px-4 rounded-xl bg-destructive text-destructive-foreground hover:opacity-90 transition-opacity font-medium text-sm"
            >
              Crisis Resources
            </button>
          </section>

          {/* Version Info */}
          <div className="text-center py-4">
            <p className="text-xs text-muted-foreground">
              MindConnect v1.0.0 • Privacy First
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
