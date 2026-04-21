"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

const screens = [
  {
    title: "You are not alone.",
    subtitle: "Welcome to MindConnect",
    description: "A safe space for authentic peer support",
  },
  {
    title: "What is MindConnect?",
    subtitle: "Connect & Support",
    description:
      "Share your feelings anonymously with peers who understand what you're going through",
  },
  {
    title: "Your Privacy Matters",
    subtitle: "Complete Anonymity",
    description:
      "Your identity is protected. Share as much or as little as you're comfortable with.",
  },
  {
    title: "What Can You Do?",
    subtitle: "Choose Your Path",
    description: "Talk to someone • Write in your journal • Learn coping tools",
  },
];

export function Onboarding({
  onComplete,
}: {
  onComplete: () => void | Promise<void>;
}) {
  const [currentScreen, setCurrentScreen] = useState(0);

  const handleNext = async () => {
    if (currentScreen < screens.length - 1) {
      setCurrentScreen(currentScreen + 1);
    } else {
      await onComplete();
    }
  };

  const screen = screens[currentScreen];
  const isLastScreen = currentScreen === screens.length - 1;

  return (
    <div className="min-h-screen flex flex-col items-center justify-between p-4 sm:p-6 bg-background relative overflow-hidden">
      {/* Soft background shapes */}
      <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-20 w-80 h-80 rounded-full bg-accent/10 blur-2xl pointer-events-none" />

      {/* Content */}
      <div className="flex flex-col-reverse items-center justify-center w-full max-w-5xl gap-2 sm:gap-4 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12 flex-1 py-4 sm:py-8">
        {/* Text */}
        <div className="text-center lg:text-left space-y-4 z-10">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            {screen.subtitle}
          </p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold text-foreground leading-tight">
            {screen.title}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground leading-relaxed max-w-xl lg:max-w-none">
            {screen.description}
          </p>
        </div>

        {/* Illustration Container */}
        <div className="flex items-center justify-center z-10 min-h-[200px] sm:min-h-[300px]">
          {currentScreen < 3 ? (
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64 flex items-center justify-center">
              <Image 
                src="/mindconnect-logo.png" 
                alt="MindConnect Logo" 
                fill
                className="object-contain"
                priority
              />
            </div>
          ) : (
            <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-full bg-primary/10 flex items-center justify-center">
                {/* Cloud Thought Bubble */}
                <div className="absolute -top-20 -right-4 sm:-top-28 sm:-right-8 z-20 w-[220px] sm:w-[260px] animate-in fade-in slide-in-from-bottom-4 duration-500 drop-shadow-xl">
                  {/* Cloud Body */}
                  <div className="relative bg-background px-6 py-5 sm:px-8 sm:py-6 rounded-[2.5rem] z-10 w-full text-center">
                    {/* Cloud Fluffs */}
                    <div className="absolute -top-4 left-6 w-14 h-14 bg-background rounded-full" />
                    <div className="absolute -top-6 right-8 w-16 h-16 sm:w-20 sm:h-20 bg-background rounded-full" />
                    <div className="absolute -bottom-4 right-10 w-14 h-14 bg-background rounded-full" />
                    <div className="absolute top-4 -left-3 w-12 h-12 bg-background rounded-full" />
                    <div className="absolute bottom-2 -left-2 w-10 h-10 bg-background rounded-full" />
                    <div className="absolute bottom-1 -right-2 w-10 h-10 bg-background rounded-full" />
                    
                    {/* Text Content */}
                    <div className="relative z-20">
                      <p className="text-xs sm:text-sm font-medium text-foreground leading-relaxed">
                        <span className="font-semibold text-primary">Hi, I'm IRA.</span><br/> I'm your AI companion. Share whatever you want without any judgement.
                      </p>
                    </div>
                  </div>

                  {/* Thought Trail */}
                  <div className="absolute -bottom-5 left-10 sm:left-12 w-6 h-6 bg-background rounded-full z-10" />
                  <div className="absolute -bottom-10 left-4 sm:left-6 w-3 h-3 bg-background rounded-full z-10" />
                </div>
                
                <Image
                  src="/ira-avatar.png"
                  alt="IRA Avatar"
                  fill
                  className="object-cover rounded-full"
                  priority
                />
              </div>
            )}
        </div>
      </div>

      {/* Progress Dots */}
      <div className="flex gap-2 mb-6 z-20">
        {screens.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentScreen(index)}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === currentScreen ? "w-8 bg-primary" : "w-2 bg-muted"
            }`}
            aria-label={`Go to screen ${index + 1}`}
          />
        ))}
      </div>

      {/* Bottom Section Container */}
      <div className="w-full flex flex-col items-center gap-4 z-20">
        {/* CTA Button */}
        <button
          onClick={handleNext}
          className="w-full sm:max-w-md py-3 sm:py-4 px-4 sm:px-6 rounded-full bg-primary text-primary-foreground font-semibold text-base sm:text-lg hover:opacity-90 active:scale-95 transition-all duration-200 flex items-center justify-center gap-2 shadow-md"
        >
          {isLastScreen ? "Enter MindConnect" : "Next"}
          <ChevronRight size={20} />
        </button>

        {/* Direct Login Links Removed */}
      </div>
    </div>
  );
}
