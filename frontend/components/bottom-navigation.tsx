"use client";

import { Home, Compass, MessageCircle, BookOpen, User } from "lucide-react";

interface BottomNavigationProps {
  activeTab: "home" | "explore" | "talk" | "journal" | "profile";
  onTabChange: (
    tab: "home" | "explore" | "talk" | "journal" | "profile",
  ) => void;
}

export function BottomNavigation({
  activeTab,
  onTabChange,
}: BottomNavigationProps) {
  const tabs = [
    { id: "home" as const, label: "Home", icon: Home },
    { id: "explore" as const, label: "Explore", icon: Compass },
    { id: "talk" as const, label: "Talk", icon: MessageCircle },
    { id: "journal" as const, label: "Journal", icon: BookOpen },
    { id: "profile" as const, label: "Profile", icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-md md:relative md:border-t-0 md:border-0 md:shadow-none">
      <div className="max-w-4xl mx-auto px-4 py-2">
        <div className="flex items-center justify-around gap-2">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={`flex flex-col items-center justify-center py-3 px-3 rounded-xl transition-all duration-200 flex-1 text-sm font-medium ${
                activeTab === id
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              aria-label={label}
            >
              <Icon
                size={24}
                className={`transition-all ${
                  activeTab === id ? "fill-current" : ""
                }`}
              />
              <span className="text-xs mt-1">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
