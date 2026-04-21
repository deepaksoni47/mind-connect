"use client";

import {
  ArrowLeft,
  MessageCircle,
  BookOpen,
  Users,
  type LucideIcon,
} from "lucide-react";

interface TopicDetailProps {
  topic: {
    title: string;
    icon: LucideIcon;
    color: string;
  };
  onBack: () => void;
  onTalkAboutIt: () => void;
}

const topicContent: Record<
  string,
  {
    description: string;
    commonFeelings: string[];
    copingStrategies: string[];
    articles: { title: string; duration: string }[];
    stats: string;
  }
> = {
  "Stress & Overwhelm": {
    description:
      "Feeling stressed or overwhelmed is your mind's way of saying there's a lot on your plate. You're not weak for feeling this way—you're human.",
    commonFeelings: [
      "Racing thoughts",
      "Difficulty focusing",
      "Physical tension",
      "Feeling behind",
      "Can't relax",
    ],
    copingStrategies: [
      "Break tasks into tiny steps",
      "Practice the 5-4-3-2-1 grounding technique",
      "Take breaks without guilt",
      "Talk to someone who gets it",
    ],
    articles: [
      {
        title: "Why Small Steps Matter When You're Overwhelmed",
        duration: "3 min read",
      },
      {
        title: "Managing Multiple Deadlines Without Burning Out",
        duration: "5 min read",
      },
      {
        title: "When Everything Feels Urgent: A Priority Guide",
        duration: "4 min read",
      },
    ],
    stats: "78% of students report feeling stressed regularly",
  },
  Anxiety: {
    description:
      "Anxiety can feel like carrying worry everywhere you go. It's exhausting, but you're not alone in this experience.",
    commonFeelings: [
      "Constant worry",
      "Physical symptoms (racing heart, sweating)",
      "Difficulty sleeping",
      "Overthinking",
      "Fear of judgment",
    ],
    copingStrategies: [
      "Practice box breathing (4-4-4-4)",
      "Challenge anxious thoughts gently",
      "Move your body, even a little",
      "Talk to someone who understands",
    ],
    articles: [
      {
        title: "Understanding Anxiety: You're Not Going Crazy",
        duration: "4 min read",
      },
      {
        title: "Physical Symptoms of Anxiety Explained",
        duration: "3 min read",
      },
      {
        title: "Grounding Techniques That Actually Work",
        duration: "5 min read",
      },
    ],
    stats: "65% of young adults experience anxiety regularly",
  },
  Loneliness: {
    description:
      "Loneliness isn't about being alone—it's about feeling disconnected. Even in a crowded room, you can feel lonely. That feeling is valid.",
    commonFeelings: [
      "Feeling invisible",
      "Like no one understands",
      "Disconnected from others",
      "Empty inside",
      "Craving real connection",
    ],
    copingStrategies: [
      'Reach out to one person, even just "hi"',
      "Join a conversation here on MindConnect",
      "Write about your feelings",
      "Remember: loneliness is temporary",
    ],
    articles: [
      { title: "You're Not Alone in Feeling Alone", duration: "3 min read" },
      {
        title: "Building Connections When You Feel Isolated",
        duration: "4 min read",
      },
      {
        title: "The Difference Between Alone and Lonely",
        duration: "3 min read",
      },
    ],
    stats: "60% of students report feeling emotionally isolated",
  },
  "Exam & Work Pressure": {
    description:
      'Academic and work pressure can feel crushing. The fear of not being "good enough" is real, but your worth isn\'t defined by grades or performance.',
    commonFeelings: [
      "Fear of failure",
      "Comparing yourself to others",
      "Imposter syndrome",
      "Can't meet expectations",
      "Exhaustion from trying",
    ],
    copingStrategies: [
      "Study in 25-minute blocks with breaks",
      "Lower the bar sometimes—done is better than perfect",
      "Talk about the pressure you feel",
      "Remember your worth isn't your output",
    ],
    articles: [
      {
        title: 'When "Just Study Harder" Isn\'t Helpful',
        duration: "4 min read",
      },
      { title: "Managing Exam Anxiety Practically", duration: "5 min read" },
      { title: "Your Worth Beyond Your Grades", duration: "3 min read" },
    ],
    stats: "82% of students feel pressure to perform academically",
  },
  "Relationship Issues": {
    description:
      "Whether it's family, friends, or romantic relationships—conflict and disconnection hurt. Your feelings about relationships matter.",
    commonFeelings: [
      "Misunderstood",
      "Conflict with loved ones",
      "Feeling unheard",
      "Guilt and confusion",
      "Not knowing how to communicate",
    ],
    copingStrategies: [
      "Name your feelings before talking",
      'Use "I feel..." instead of "You always..."',
      "Take space when needed",
      "Talk to someone neutral",
    ],
    articles: [
      { title: "When Family Doesn't Understand You", duration: "4 min read" },
      { title: "Setting Boundaries Without Guilt", duration: "5 min read" },
      {
        title: "Communication Tips That Actually Help",
        duration: "4 min read",
      },
    ],
    stats: "70% of young adults struggle with relationship communication",
  },
  "Sleep & Rest": {
    description:
      "Sleep issues affect everything—mood, focus, and health. If you're struggling to rest, your body is trying to tell you something.",
    commonFeelings: [
      "Can't fall asleep",
      "Racing mind at night",
      "Waking up exhausted",
      "Feeling guilty for resting",
      "Oversleeping or undersleeping",
    ],
    copingStrategies: [
      "Create a wind-down routine (no screens 30 min before)",
      "Journal before bed to clear your mind",
      "Try progressive muscle relaxation",
      "Give yourself permission to rest",
    ],
    articles: [
      {
        title: "Why Your Mind Won't Shut Off at Night",
        duration: "3 min read",
      },
      { title: "Building a Calming Bedtime Routine", duration: "4 min read" },
      { title: "Rest Without Guilt: You Deserve It", duration: "3 min read" },
    ],
    stats: "55% of students report poor sleep quality",
  },
};

export function TopicDetail({
  topic,
  onBack,
  onTalkAboutIt,
}: TopicDetailProps) {
  const content =
    topicContent[topic.title] || topicContent["Stress & Overwhelm"];
  const IconComponent = topic.icon;

  return (
    <div className="min-h-screen flex flex-col bg-background pb-24 lg:pb-12">
      {/* Header */}
      <div className="px-4 md:px-6 lg:px-8 pt-8 md:pt-12 pb-8 border-b border-border bg-muted/40">
        <div className="max-w-5xl mx-auto">
          <button
            onClick={onBack}
            className="p-2 rounded-full bg-card border border-border hover:bg-muted transition-colors mb-6"
            aria-label="Go back"
          >
            <ArrowLeft size={22} className="text-foreground" />
          </button>

          <div className="flex items-center gap-4">
            <div className="p-4 rounded-2xl bg-primary/15">
              <IconComponent
                size={40}
                className="text-primary"
                strokeWidth={2}
              />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-semibold text-foreground">
                {topic.title}
              </h1>
              <p className="text-sm text-muted-foreground mt-2">
                {content.stats}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 lg:px-8 py-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Description */}
            <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
              <p className="text-foreground leading-relaxed">
                {content.description}
              </p>
            </div>

            {/* Quick Action */}
            <button
              onClick={onTalkAboutIt}
              className="w-full p-6 rounded-2xl bg-card border border-border shadow-md hover:shadow-lg transition-all text-left"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-primary/15">
                  <MessageCircle size={22} className="text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground text-lg">
                    Talk About It
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Connect with someone who understands
                  </p>
                </div>
                <div className="text-primary text-xl">→</div>
              </div>
            </button>

            {/* Common Feelings */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Users size={18} className="text-primary" />
                <h2 className="font-semibold text-foreground">
                  Common Feelings
                </h2>
              </div>
              <div className="space-y-2">
                {content.commonFeelings.map((feeling, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-card border border-border text-sm text-foreground"
                  >
                    {feeling}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Coping Strategies */}
            <div className="space-y-3">
              <h2 className="font-semibold text-foreground">What Can Help</h2>
              <div className="space-y-2">
                {content.copingStrategies.map((strategy, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-primary/8 border border-border text-sm text-foreground"
                  >
                    {strategy}
                  </div>
                ))}
              </div>
            </div>

            {/* Articles */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <BookOpen size={18} className="text-secondary" />
                <h2 className="font-semibold text-foreground">Learn More</h2>
              </div>
              <div className="space-y-3">
                {content.articles.map((article, idx) => (
                  <button
                    key={idx}
                    className="w-full p-4 rounded-xl bg-card border border-border shadow-sm hover:shadow-md transition-shadow text-left"
                  >
                    <h4 className="font-medium text-foreground text-sm">
                      {article.title}
                    </h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      {article.duration}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
