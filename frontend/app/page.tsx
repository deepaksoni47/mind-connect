"use client";
//nitin
import { useState } from "react";
import { Onboarding } from "@/components/onboarding";
import { LoginScreen } from "@/components/login-screen";
import { SignupScreen } from "@/components/signup-screen";
import { HomeScreen } from "@/components/home-screen";
import { ExploreScreen } from "@/components/explore-screen";
import { TalkScreen } from "@/components/talk-screen";
import { JournalScreen } from "@/components/journal-screen";
import { StoriesScreen } from "@/components/stories-screen";
import { ProfileScreen } from "@/components/profile-screen";
import { Navigation } from "@/components/navigation";
import { useAuth } from "@/context/AuthContext";

type Screen = "home" | "explore" | "talk" | "journal" | "profile" | "stories";
type AuthMode = "onboarding" | "login" | "signup";
// to push nitin changes to main branch v2
export default function Page() {
  const { authenticated, loading, startAnonymousSession } = useAuth();
  const [activeScreen, setActiveScreen] = useState<Screen>("home");
  const [authMode, setAuthMode] = useState<AuthMode>("onboarding");

  console.log("Current API Base URL:", process.env.NEXT_PUBLIC_API_BASE_URL);

  if (loading) {
    return null;
  }

  if (!authenticated) {
    if (authMode === "onboarding") {
      return (
        <Onboarding
          onComplete={async () => {
            setAuthMode("signup");
          }}
        />
      );
    }

    if (authMode === "login") {
      return (
        <LoginScreen
          onBack={() => setAuthMode("onboarding")}
          onSignupClick={() => setAuthMode("signup")}
        />
      );
    }

    if (authMode === "signup") {
      return (
        <SignupScreen
          onBack={() => setAuthMode("onboarding")}
          onLoginClick={() => setAuthMode("login")}
        />
      );
    }
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-background md:bg-muted">
      {/* Desktop Sidebar added via Navigation component */}
      <Navigation activeTab={activeScreen} onTabChange={setActiveScreen} />

      {/* Main content area with padding for mobile bottom nav and desktop sidebar */}
      <div className="flex-1 overflow-y-auto pb-20 lg:pb-0 lg:ml-64">
        {activeScreen === "home" && (
          <HomeScreen
            onNavigateToTalk={() => setActiveScreen("talk")}
            onNavigateToJournal={() => setActiveScreen("journal")}
            onNavigateToStories={() => setActiveScreen("stories")}
            onNavigateToExplore={() => {
              setActiveScreen("explore");
              // Wait for the target section to mount before scrolling.
              setTimeout(() => {
                document
                  .getElementById("focus-games")
                  ?.scrollIntoView({ behavior: "smooth" });
              }, 100);
            }}
          />
        )}
        {activeScreen === "explore" && <ExploreScreen />}
        {activeScreen === "talk" && <TalkScreen />}
        {activeScreen === "journal" && (
          <JournalScreen
            onNavigateToStories={() => setActiveScreen("stories")}
            onNavigateToCreateStory={() => {
              sessionStorage.setItem("stories_initial_view", "create");
              setActiveScreen("stories");
            }}
          />
        )}
        {activeScreen === "stories" && (
          <StoriesScreen
            onNavigateToJournal={() => setActiveScreen("journal")}
            initialView="list"
          />
        )}
        {activeScreen === "profile" && <ProfileScreen />}
      </div>
    </div>
  );
}
