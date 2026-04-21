"use client";

import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Phone,
  MessageSquare,
  Globe,
  Heart,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { chatService } from "@/services/chatService";

interface CrisisResourcesProps {
  onBack: () => void;
}

// Hardcoded fallback data
const fallbackEmergencyContacts = [
  {
    name: "988 Suicide & Crisis Lifeline",
    phone: "988",
    url: "https://988lifeline.org",
  },
  {
    name: "Crisis Text Line",
    phone: "Text HOME to 741741",
    url: "https://www.crisistextline.org",
  },
  {
    name: "SAMHSA National Helpline",
    phone: "1-800-662-4357",
    url: "https://www.samhsa.gov",
  },
];

const internationalResources = [
  {
    country: "India",
    resources: [
      { name: "AASRA", number: "91-9820466726" },
      { name: "Vandrevala Foundation", number: "1860-2662-345" },
    ],
  },
  {
    country: "UK",
    resources: [
      { name: "Samaritans", number: "116 123" },
      { name: "CALM", number: "0800 58 58 58" },
    ],
  },
  {
    country: "Canada",
    resources: [
      { name: "Canada Suicide Prevention", number: "1-833-456-4566" },
      { name: "Kids Help Phone", number: "1-800-668-6868" },
    ],
  },
  {
    country: "Australia",
    resources: [
      { name: "Lifeline Australia", number: "13 11 14" },
      { name: "Beyond Blue", number: "1300 22 4636" },
    ],
  },
];

const campusResources = [
  "University Counseling Center",
  "Student Health Services",
  "Campus Crisis Line",
  "Resident Advisor or Student Affairs",
];

const iconMap: Record<string, typeof Phone> = {
  Phone: Phone,
  MessageSquare: MessageSquare,
};

export function CrisisResources({ onBack }: CrisisResourcesProps) {
  const [apiResources, setApiResources] = useState<
    Array<{ name: string; phone: string; url?: string }>
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchResources = async () => {
      try {
        const data = await chatService.getCrisisResources("US");
        if (mounted && data.resources?.length > 0) {
          setApiResources(data.resources);
        }
      } catch {
        // Silently fall back to hardcoded data
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchResources();
    return () => {
      mounted = false;
    };
  }, []);

  const emergencyContacts =
    apiResources.length > 0 ? apiResources : fallbackEmergencyContacts;

  return (
    <div className="min-h-screen flex flex-col bg-background pb-24 lg:pb-12">
      {/* Header */}
      <div className="px-4 md:px-6 lg:px-8 pt-8 md:pt-12 pb-8 border-b border-border bg-muted/40">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={onBack}
            className="p-2 rounded-full bg-card border border-border hover:bg-muted transition-colors mb-6"
            aria-label="Go back"
          >
            <ArrowLeft size={22} className="text-foreground" />
          </button>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 rounded-full bg-destructive/10">
              <Heart size={22} className="text-destructive" />
            </div>
            <h1 className="text-3xl md:text-4xl font-semibold text-foreground">
              Crisis Resources
            </h1>
          </div>
          <p className="text-muted-foreground">
            Immediate support when you need it most
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 lg:px-8 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Alert Banner */}
          <div className="p-5 rounded-2xl bg-destructive/10 border border-destructive/20 flex gap-3">
            <AlertCircle
              size={20}
              className="text-destructive flex-shrink-0 mt-0.5"
            />
            <div>
              <p className="text-sm font-semibold text-foreground">
                If you're in immediate danger
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Please call emergency services (911) or go to your nearest
                emergency room
              </p>
            </div>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* US Emergency Contacts */}
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                24/7 Emergency Support (US)
              </h2>

              {loading ? (
                <div className="flex justify-center py-8">
                  <Loader2
                    size={24}
                    className="animate-spin text-muted-foreground"
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  {emergencyContacts.map((contact, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl bg-card border border-border shadow-sm"
                    >
                      <div className="flex items-start gap-4">
                        <div className="p-3 rounded-xl bg-destructive/10">
                          <Phone size={22} className="text-destructive" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground">
                            {contact.name}
                          </h3>
                          <p className="text-2xl font-semibold text-foreground mt-2">
                            {contact.phone}
                          </p>
                          {contact.url && (
                            <a
                              href={contact.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-muted-foreground hover:text-foreground mt-1 inline-block"
                            >
                              {contact.url}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* International Resources */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Globe size={16} className="text-muted-foreground" />
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                  International Resources
                </h2>
              </div>
              <div className="space-y-3">
                {internationalResources.map((location, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-card border border-border shadow-sm"
                  >
                    <h3 className="font-semibold text-foreground mb-3">
                      {location.country}
                    </h3>
                    <div className="space-y-2">
                      {location.resources.map((resource, ridx) => (
                        <div
                          key={ridx}
                          className="flex justify-between items-center"
                        >
                          <span className="text-sm text-muted-foreground">
                            {resource.name}
                          </span>
                          <span className="text-sm font-semibold text-foreground">
                            {resource.number}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Campus Resources */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Campus Resources
            </h2>
            <div className="p-5 rounded-2xl bg-card border border-border shadow-sm">
              <p className="text-sm text-muted-foreground mb-3">
                Most campuses offer free support:
              </p>
              <ul className="space-y-2">
                {campusResources.map((resource, idx) => (
                  <li
                    key={idx}
                    className="text-sm text-foreground flex items-center gap-2"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    {resource}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Additional Info */}
          <div className="p-5 rounded-2xl bg-primary/8 border border-border">
            <p className="text-sm text-foreground leading-relaxed">
              <strong>Remember:</strong> Reaching out is a sign of strength, not
              weakness. These services are confidential and staffed by trained
              professionals who care.
            </p>
          </div>

          {/* Find More Resources */}
          <a
            href="https://findahelpline.com"
            target="_blank"
            rel="noopener noreferrer"
            className="block p-4 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-foreground">
                  Find Helplines Worldwide
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  findahelpline.com
                </p>
              </div>
              <Globe size={20} className="text-muted-foreground" />
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
