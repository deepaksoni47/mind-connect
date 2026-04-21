"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Heart,
  MessageCircle,
  BookOpen,
  Wind,
  Sparkles,
  Clock,
  Loader2,
} from "lucide-react";
import { BreathingExercise } from "./breathing-exercise";
import { GroundingExercise } from "./grounding-exercise";
import { storiesService } from "@/services/storiesService";
import type { CommunityStory } from "@/services/types";

interface HomeScreenProps {
  onNavigateToTalk?: () => void;
  onNavigateToJournal?: () => void;
  onNavigateToExplore?: () => void;
  onNavigateToStories?: () => void;
}

export function HomeScreen({
  onNavigateToTalk,
  onNavigateToJournal,
  onNavigateToExplore,
  onNavigateToStories,
}: HomeScreenProps = {}) {
  const [showBreathingExercise, setShowBreathingExercise] = useState(false);
  const [showGroundingExercise, setShowGroundingExercise] = useState(false);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [latestStories, setLatestStories] = useState<CommunityStory[]>([]);
  const [storiesLoading, setStoriesLoading] = useState(true);
  const currentHour = new Date().getHours();
  const greeting =
    currentHour < 12
      ? "Good morning"
      : currentHour < 18
        ? "Good afternoon"
        : "Good evening";

  useEffect(() => {
    storiesService.listStories({ limit: 3 })
      .then((data) => setLatestStories(data.items))
      .catch(() => setLatestStories([]))
      .finally(() => setStoriesLoading(false));
  }, []);

  const handleStoryClick = (story: CommunityStory) => {
    sessionStorage.setItem("stories_selected_story", JSON.stringify(story));
    onNavigateToStories?.();
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Main Container - Responsive width for better desktop experience */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-12 lg:py-16 pb-24 md:pb-12">
        {/* Greeting Section - Full width, generous spacing */}
        <div className="mb-12 lg:mb-20">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold text-foreground leading-tight max-w-3xl">
            {greeting}
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mt-4 max-w-2xl">
            You're in a safe space here.
          </p>
        </div>

        {/* Two-column layout for Action Card and Mood Check-in on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12 lg:mb-16">
          {/* Primary Action Card - Talk to Someone */}
          <div>
            <div className="bg-primary/15 rounded-2xl lg:rounded-3xl p-8 lg:p-10 border border-border shadow-md hover:shadow-lg transition-shadow h-full">
              <h2 className="text-2xl lg:text-3xl font-semibold text-foreground mb-3">
                Talk to Someone
              </h2>
              <p className="text-muted-foreground mb-8 text-base lg:text-lg leading-relaxed">
                Connect with support right now. Choose what feels right for you.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col gap-3">
                <button
                  onClick={onNavigateToTalk}
                  className="px-6 py-3 lg:py-4 rounded-lg lg:rounded-xl bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity text-center"
                >
                  Chat with Ira
                </button>
                <button
                  onClick={onNavigateToTalk}
                  className="px-6 py-3 lg:py-4 rounded-lg lg:rounded-xl bg-secondary text-secondary-foreground font-medium hover:opacity-90 transition-opacity text-center"
                >
                  Talk to a Peer
                </button>
                <button
                  onClick={onNavigateToTalk}
                  className="px-6 py-3 lg:py-4 rounded-lg lg:rounded-xl border-2 border-primary text-foreground font-medium hover:bg-primary/10 transition-colors text-center"
                >
                  Book a Counselor
                </button>
              </div>
            </div>
          </div>

          {/* Mood Check-in - Beside Talk to Someone on desktop */}
          <div>
            <div className="bg-accent/10 rounded-2xl lg:rounded-3xl p-8 lg:p-10 border border-border shadow-md h-full">
              
              {/* IRA Avatar + Speech Bubble */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-6 mb-8 relative">
                <div className="relative w-16 h-16 lg:w-20 lg:h-20 flex-shrink-0 animate-in fade-in zoom-in-50 duration-500 hidden sm:block">
                  <Image
                    src="/excited-ira.png"
                    alt="Excited IRA"
                    fill
                    className="object-cover rounded-full shadow-md"
                  />
                </div>
                
                {/* Mobile avatar at top (optional, can just hide on mobile or show smaller) */}
                <div className="relative w-12 h-12 flex-shrink-0 animate-in fade-in zoom-in-50 duration-500 sm:hidden">
                  <Image
                    src="/excited-ira.png"
                    alt="Excited IRA"
                    fill
                    className="object-cover rounded-full shadow-sm"
                  />
                </div>
                
                {/* Cloud Thought Bubble */}
                <div className="relative flex-1 z-20 drop-shadow-md animate-in fade-in slide-in-from-right-4 duration-500 w-full">
                  {/* Cloud Body */}
                  <div className="relative bg-background px-6 py-5 rounded-[2rem] z-10 w-full text-center sm:text-left">
                    {/* Cloud Fluffs */}
                    <div className="absolute -top-3 left-6 w-8 h-8 bg-background rounded-full hidden sm:block" />
                    <div className="absolute -top-4 right-10 w-12 h-12 bg-background rounded-full hidden sm:block" />
                    <div className="absolute -bottom-3 right-8 w-10 h-10 bg-background rounded-full" />
                    <div className="absolute top-2 -left-2 w-8 h-8 bg-background rounded-full hidden sm:block" />
                    <div className="absolute bottom-2 -left-2 w-8 h-8 bg-background rounded-full hidden sm:block" />
                    
                    {/* Text Content */}
                    <div className="relative z-20 flex items-center justify-between">
                      <h2 className="text-xl lg:text-2xl font-semibold text-foreground">
                        How are you feeling?
                      </h2>
                      <Heart
                        size={24}
                        className={`transition-all flex-shrink-0 ml-4 ${selectedMood !== null ? "fill-primary text-primary" : "text-muted-foreground"}`}
                      />
                    </div>
                  </div>

                  {/* Thought Trail - Pointing to left avatar on desktop */}
                  <div className="absolute bottom-4 -left-3 w-4 h-4 bg-background rounded-full z-10 hidden sm:block" />
                  <div className="absolute bottom-2 -left-6 w-2 h-2 bg-background rounded-full z-10 hidden sm:block" />
                  
                  {/* Thought Trail - Pointing to top avatar on mobile */}
                  <div className="absolute -top-3 left-6 w-4 h-4 bg-background rounded-full z-10 sm:hidden" />
                  <div className="absolute -top-6 left-4 w-2 h-2 bg-background rounded-full z-10 sm:hidden" />
                </div>
              </div>
              <div className="flex gap-3 lg:gap-4 justify-between lg:justify-start mb-4">
                {["😔", "😐", "🙂", "😊", "😌"].map((emoji, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedMood(i)}
                    className={`w-12 h-12 lg:w-14 lg:h-14 rounded-full transition-all duration-200 text-xl lg:text-2xl font-semibold flex items-center justify-center flex-shrink-0 ${
                      selectedMood === i
                        ? "bg-primary text-white scale-110 shadow-md"
                        : "bg-card border border-border hover:bg-primary/20 hover:scale-105"
                    }`}
                    aria-label={`Mood ${i + 1}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              {selectedMood !== null && (
                <p className="text-sm lg:text-base text-muted-foreground animate-fade-in">
                  Thanks for sharing. All your feelings are valid and welcome
                  here.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Tools Section */}
        <div className="mb-12 lg:mb-16">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-6">
            Calm Tools
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Breathing Exercise */}
            <button
              onClick={() => setShowBreathingExercise(true)}
              className="p-6 rounded-2xl bg-card border border-border shadow-md hover:shadow-lg hover:bg-muted transition-all text-left"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-secondary/20 flex-shrink-0">
                  <Wind size={24} className="text-secondary" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-foreground">Breathing</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    2-minute calm
                  </p>
                </div>
              </div>
            </button>

            {/* Grounding Practice */}
            <button
              onClick={() => setShowGroundingExercise(true)}
              className="p-6 rounded-2xl bg-card border border-border shadow-md hover:shadow-lg hover:bg-muted transition-all text-left"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-accent/20 flex-shrink-0">
                  <Sparkles size={24} className="text-accent" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-foreground">Grounding</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    5-minute practice
                  </p>
                </div>
              </div>
            </button>

            {/* Focus Reset Games */}
            <button
              onClick={onNavigateToExplore}
              className="p-6 rounded-2xl bg-card border border-border shadow-md hover:shadow-lg hover:bg-muted transition-all text-left"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-primary/20 flex-shrink-0">
                  <Clock size={24} className="text-primary" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-foreground">Focus Reset Games</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    Play games to clear your mind
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Two-column desktop layout for Journal and Stories */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12 lg:mb-16">
          {/* Journal & Write Section - 2 columns on desktop */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-6">
              Express Yourself
            </h3>
            <button
              onClick={onNavigateToJournal}
              className="w-full p-8 rounded-2xl bg-card border border-border shadow-md hover:shadow-lg transition-all text-left"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-primary/20 flex-shrink-0">
                  <BookOpen size={28} className="text-primary" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-foreground text-lg lg:text-xl">
                    Write in Your Journal
                  </h4>
                  <p className="text-muted-foreground mt-2 text-base">
                    A private space to express your thoughts and feelings. No
                    judgment, just you.
                  </p>
                </div>
              </div>
            </button>
          </div>

          {/* Stories Preview - Sidebar on desktop */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Stories
              </h3>
              <button
                onClick={() => onNavigateToStories?.()}
                className="text-xs text-primary hover:underline font-medium"
              >
                View all
              </button>
            </div>
            <div className="space-y-3">
              {storiesLoading ? (
                <div className="flex justify-center py-6">
                  <Loader2 size={20} className="animate-spin text-muted-foreground" />
                </div>
              ) : latestStories.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No stories yet.</p>
              ) : (
                latestStories.map((story) => (
                  <button
                    key={story.id}
                    onClick={() => handleStoryClick(story)}
                    className="w-full p-4 rounded-xl bg-card border border-border shadow-sm hover:shadow-md transition-all text-left hover:bg-muted"
                  >
                    <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full inline-block">
                      {story.category}
                    </span>
                    <h4 className="font-medium text-foreground mt-2 line-clamp-2 text-sm leading-snug">
                      {story.title}
                    </h4>
                    {story.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{story.description}</p>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Trust Indicators - Subtle Footer */}
        <div>
          <div className="p-6 md:p-8 lg:p-10 rounded-2xl lg:rounded-3xl bg-muted/50 border border-border">
            <h3 className="font-semibold text-foreground mb-4 lg:mb-6 text-lg">
              Your Safety, Always
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              {[
                "Anonymous access available",
                "End-to-end encrypted conversations",
                "Licensed, background-verified counselors",
                "Crisis escalation available 24/7",
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <span className="text-primary font-bold mt-0.5 flex-shrink-0 flex justify-center">
                    •
                  </span>
                  <span className="text-sm text-muted-foreground leading-relaxed">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Breathing Exercise Modal */}
      {showBreathingExercise && (
        <BreathingExercise onClose={() => setShowBreathingExercise(false)} />
      )}

      {/* Grounding Exercise Modal */}
      {showGroundingExercise && (
        <GroundingExercise onClose={() => setShowGroundingExercise(false)} />
      )}
    </div>
  );
}
