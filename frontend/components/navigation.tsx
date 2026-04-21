"use client";

import {
  Home,
  Compass,
  MessageCircle,
  BookOpen,
  User,
  Heart,
} from "lucide-react";

interface NavigationProps {
  activeTab: "home" | "explore" | "talk" | "journal" | "profile" | "stories";
  onTabChange: (
    tab: "home" | "explore" | "talk" | "journal" | "profile" | "stories",
  ) => void;
}

export function Navigation({ activeTab, onTabChange }: NavigationProps) {
  const tabs = [
    { id: "home" as const, label: "Home", icon: Home },
    { id: "explore" as const, label: "Explore", icon: Compass },
    { id: "talk" as const, label: "Talk", icon: MessageCircle },
    { id: "journal" as const, label: "Journal", icon: BookOpen },
    { id: "profile" as const, label: "Profile", icon: User },
  ];

  return (
    <>
      {/* Mobile Top Header - Visible on lg- screens */}
      <header className="lg:hidden flex items-center gap-2 p-4 bg-card border-b border-border sticky top-0 z-50">
        <div className="flex items-center justify-center">
          <img src="/mindconnect-logo.png" alt="MindConnect Logo" className="w-10 h-10 object-contain" />
        </div>
        <h1 className="text-lg font-semibold text-foreground">
          MindConnect
        </h1>
      </header>

      {/* Mobile Bottom Navigation - Hidden on lg+ screens */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-md lg:hidden">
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

      {/* Desktop Left Sidebar Navigation - Hidden on md- screens */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-64 bg-card border-r border-border flex-col p-8">
        {/* Logo/Brand Section */}
        <div className="mb-12">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center">
              <img src="/mindconnect-logo.png" alt="MindConnect Logo" className="w-12 h-12 object-contain" />
            </div>
            <h1 className="text-xl font-semibold text-foreground">
              MindConnect
            </h1>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex flex-col gap-2 flex-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 font-medium text-base ${
                activeTab === id
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
              aria-label={label}
            >
              <Icon
                size={24}
                className={`transition-all flex-shrink-0 ${
                  activeTab === id ? "fill-current" : ""
                }`}
              />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Bottom Sidebar Content */}
        <div className="border-t border-border pt-6">
          <p className="text-xs text-muted-foreground text-center">
            Mental health support, always available.
          </p>
        </div>
      </aside>
    </>
  );
}
