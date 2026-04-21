"use client";

import { useState } from "react";
import {
  Brain,
  Heart,
  Users,
  BookOpen,
  Moon,
  MessageCircle,
  Focus,
  Sparkles,
  HandHeart,
  Wind,
  UserCheck,
  ArrowRight,
  Lightbulb,
  Gamepad2,
  Zap,
  Target,
} from "lucide-react";
import { TopicDetail } from "./topic-detail";
import { CounselorBooking } from "./counselor-booking";
import { ReactionSpeedTest } from "./reaction-speed-test";
import { MemoryCardGame } from "./memory-card-game";
import { AimTrainer } from "./aim-trainer";
import { BreathingExercise } from "./breathing-exercise";
import { GroundingExercise } from "./grounding-exercise";
import { MindfulnessExercise } from "./mindfulness-exercise";
import { ProgressiveRelaxation } from "./progressive-relaxation";

const categories = [
  { title: "Stress & Overwhelm", icon: Brain, color: "text-primary" },
  { title: "Anxiety", icon: Heart, color: "text-primary" },
  { title: "Loneliness", icon: Users, color: "text-primary" },
  { title: "Exam & Work Pressure", icon: BookOpen, color: "text-primary" },
  { title: "Relationship Issues", icon: MessageCircle, color: "text-primary" },
  { title: "Sleep & Rest", icon: Moon, color: "text-primary" },
];

const tools = [
  {
    title: "Grounding Technique",
    description: "5-4-3-2-1 sensory exercise",
    icon: Focus,
  },
  {
    title: "Mindfulness",
    description: "Stay present in the moment",
    icon: Sparkles,
  },
  {
    title: "Progressive Relaxation",
    description: "Release tension gradually",
    icon: HandHeart,
  },
  {
    title: "Box Breathing",
    description: "4-4-4-4 breathing pattern",
    icon: Wind,
  },
];

const articles = [
  {
    title: "Understanding Anxiety: A Beginner's Guide",
    duration: "4 min read",
    category: "Mental Health",
  },
  {
    title: "Building Healthy Coping Mechanisms",
    duration: "5 min read",
    category: "Wellness",
  },
  {
    title: "The Power of Self-Compassion",
    duration: "3 min read",
    category: "Self-Care",
  },
  {
    title: "Managing Academic Stress Effectively",
    duration: "6 min read",
    category: "Student Life",
  },
  {
    title: "When to Seek Professional Help",
    duration: "5 min read",
    category: "Resources",
  },
  {
    title: "Sleep Hygiene for Mental Wellness",
    duration: "4 min read",
    category: "Wellness",
  },
];

export function ExploreScreen() {
  const [
    selectedTopic,
    setSelectedTopic,
  ] = useState<(typeof categories)[0] | null>(null);
  const [showCounselorBooking, setShowCounselorBooking] = useState(false);
  const [showReactionGame, setShowReactionGame] = useState(false);
  const [showMemoryGame, setShowMemoryGame] = useState(false);
  const [showAimTrainer, setShowAimTrainer] = useState(false);
  const [showBreathing, setShowBreathing] = useState(false);
  const [showGrounding, setShowGrounding] = useState(false);
  const [showMindfulness, setShowMindfulness] = useState(false);
  const [showProgressiveRelaxation, setShowProgressiveRelaxation] = useState(false);

  // Show fullscreen calm tools
  if (showBreathing) return <BreathingExercise onClose={() => setShowBreathing(false)} />;
  if (showGrounding) return <GroundingExercise onClose={() => setShowGrounding(false)} />;
  if (showMindfulness) return <MindfulnessExercise onClose={() => setShowMindfulness(false)} />;
  if (showProgressiveRelaxation) return <ProgressiveRelaxation onClose={() => setShowProgressiveRelaxation(false)} />;

  // Show fullscreen games
  if (showReactionGame) {
    return <ReactionSpeedTest onClose={() => setShowReactionGame(false)} />;
  }
  if (showMemoryGame) {
    return <MemoryCardGame onClose={() => setShowMemoryGame(false)} />;
  }
  if (showAimTrainer) {
    return <AimTrainer onClose={() => setShowAimTrainer(false)} />;
  }

  // Show counselor booking if active
  if (showCounselorBooking) {
    return <CounselorBooking onBack={() => setShowCounselorBooking(false)} />;
  }

  // Show topic detail if selected
  if (selectedTopic) {
    return (
      <TopicDetail
        topic={selectedTopic}
        onBack={() => setSelectedTopic(null)}
        onTalkAboutIt={() => {
          setSelectedTopic(null);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Main Container - Responsive width */}
      <div className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-12 lg:py-16 pb-24 lg:pb-12">

        {/* Header */}
        <div className="mb-12 lg:mb-16">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold text-foreground leading-tight">
            Explore
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mt-4 max-w-2xl">
            Discover support, tools, and stories at your own pace.
          </p>
        </div>

        {/* Categories Section */}
        <div className="mb-12 lg:mb-16">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-6">
            What's on your mind?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category, idx) => {
              const IconComponent = category.icon;
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedTopic(category)}
                  className="p-6 rounded-2xl bg-card border border-border shadow-md hover:shadow-lg transition-shadow text-left group"
                >
                  <div className="mb-4">
                    <div className="p-3 rounded-xl bg-primary/15 w-fit group-hover:bg-primary/25 transition-colors">
                      <IconComponent size={24} className="text-primary" />
                    </div>
                  </div>
                  <h3 className="font-semibold text-foreground text-base">
                    {category.title}
                  </h3>
                </button>
              );
            })}
          </div>
        </div>

        {/* Coping Tools Section */}
        <div className="mb-12 lg:mb-16">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-6">
            Calm Tools
          </h2>
          <div className="space-y-3">
            {tools.map((tool, idx) => {
              const ToolIcon = tool.icon;
              const handlers = [
                () => setShowGrounding(true),
                () => setShowMindfulness(true),
                () => setShowProgressiveRelaxation(true),
                () => setShowBreathing(true),
              ];
              return (
                <button
                  key={idx}
                  onClick={handlers[idx]}
                  className="w-full p-5 rounded-xl bg-card border border-border shadow-sm hover:shadow-md transition-all text-left group"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 rounded-lg bg-secondary/15 flex-shrink-0 group-hover:bg-secondary/25 transition-colors">
                      <ToolIcon size={20} className="text-secondary" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground text-base">
                        {tool.title}
                      </h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        {tool.description}
                      </p>
                    </div>
                    <ArrowRight
                      size={20}
                      className="text-muted-foreground group-hover:text-foreground transition-colors flex-shrink-0 mt-1"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Focus Games Section */}
        <div id="focus-games" className="mb-12 lg:mb-16">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-6">
            Focus Reset Games
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => setShowReactionGame(true)}
              className="p-6 rounded-2xl bg-card border border-border shadow-md hover:shadow-lg transition-all text-left group hover:border-primary/30"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-primary/10 flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                  <Zap size={24} className="text-primary" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-foreground text-base">Reaction Speed Test</h4>
                  <p className="text-sm text-muted-foreground mt-1">How fast are your reflexes? A quick focus reset.</p>
                  <span className="inline-block mt-3 text-xs font-medium text-primary bg-primary/10 px-2.5 py-1 rounded-full">
                    10–30 sec
                  </span>
                </div>
                <ArrowRight size={18} className="text-muted-foreground group-hover:text-foreground transition-colors flex-shrink-0 mt-1" />
              </div>
            </button>

            <button
              onClick={() => setShowMemoryGame(true)}
              className="p-6 rounded-2xl bg-card border border-border shadow-md hover:shadow-lg transition-all text-left group hover:border-primary/30"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-purple-500/10 flex-shrink-0 group-hover:bg-purple-500/20 transition-colors">
                  <Gamepad2 size={24} className="text-purple-500" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-foreground text-base">Memory Match</h4>
                  <p className="text-sm text-muted-foreground mt-1">Flip cards to find all pairs. A calm focus reset.</p>
                  <span className="inline-block mt-3 text-xs font-medium text-purple-500 bg-purple-500/10 px-2.5 py-1 rounded-full">
                    1–2 min
                  </span>
                </div>
                <ArrowRight size={18} className="text-muted-foreground group-hover:text-foreground transition-colors flex-shrink-0 mt-1" />
              </div>
            </button>

            <button
              onClick={() => setShowAimTrainer(true)}
              className="p-6 rounded-2xl bg-card border border-border shadow-md hover:shadow-lg transition-all text-left group hover:border-rose-500/30"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-rose-500/10 flex-shrink-0 group-hover:bg-rose-500/20 transition-colors">
                  <Target size={24} className="text-rose-500" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-foreground text-base">Aim Trainer</h4>
                  <p className="text-sm text-muted-foreground mt-1">Click targets before time runs out. Sharpen your focus.</p>
                  <span className="inline-block mt-3 text-xs font-medium text-rose-500 bg-rose-500/10 px-2.5 py-1 rounded-full">
                    30 sec
                  </span>
                </div>
                <ArrowRight size={18} className="text-muted-foreground group-hover:text-foreground transition-colors flex-shrink-0 mt-1" />
              </div>
            </button>
          </div>
        </div>


        <div className="mb-12 lg:mb-16">
          <button
            onClick={() => setShowCounselorBooking(true)}
            className="w-full p-8 rounded-2xl bg-accent/10 border border-border shadow-md hover:shadow-lg transition-shadow text-left"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-accent/20 flex-shrink-0">
                <UserCheck size={28} className="text-accent" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl md:text-2xl font-semibold text-foreground">
                  Book a Counselor
                </h3>
                <p className="text-base text-muted-foreground mt-2">
                  Schedule a session with a licensed professional for personalized support.
                </p>
                <div className="mt-4">
                  <span className="text-sm font-medium text-accent">
                    View Available Slots →
                  </span>
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* Articles & Stories Section */}
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-6">
            Articles & Insights
          </h2>
          <div className="space-y-3">
            {articles.map((article, idx) => (
              <button
                key={idx}
                className="w-full p-5 rounded-xl bg-card border border-border shadow-sm hover:shadow-md transition-all text-left group"
              >
                <div className="flex items-start gap-4">
                  <div className="w-2 h-2 rounded-full bg-primary/40 mt-2 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-foreground text-base leading-snug">
                          {article.title}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-2">
                          {article.duration}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-primary bg-primary/10 px-2.5 py-1 rounded-full flex-shrink-0 ml-2">
                        {article.category}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Supportive Footer Note */}
        <div className="mt-12 lg:mt-16 p-6 rounded-2xl bg-muted/50 border border-border text-center">
          <p className="text-sm text-muted-foreground leading-relaxed">
            You're not alone in this. IRA and our peer community are here for you. Take your time exploring what feels right.
          </p>
        </div>

      </div>
    </div>
  );
}
