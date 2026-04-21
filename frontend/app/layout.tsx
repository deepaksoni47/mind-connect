import React from "react";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  metadataBase: new URL("https://mind-connect.me"),
  title: {
    default:
      "MindConnect - Anonymous Mental Health Support Platform for Students",
    template: "%s | MindConnect",
  },
  description:
    "MindConnect is an anonymous mental health support platform for students offering AI chat, peer listeners, professional counseling, journaling, and wellness tools to provide safe and accessible emotional support.",
  applicationName: "MindConnect",
  category: "Mental Health / Student Support / AI Platform / Social Support",
  referrer: "origin-when-cross-origin",
  keywords: [
    "mental health support",
    "student mental health",
    "anonymous chat support",
    "ai mental health chatbot",
    "peer support platform",
    "online counseling support",
    "mental wellness tools",
    "stress relief for students",
    "college mental health",
    "emotional support platform",
    "anonymous help platform",
    "student wellness app",
    "mindconnect",
    "mind-connect",
    "mind connect platform",
    "mind-connect.me",
  ],
  alternates: {
    canonical: "https://mind-connect.me",
  },
  authors: [{ name: "MindConnect" }],
  creator: "MindConnect",
  publisher: "MindConnect",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
  openGraph: {
    title: "MindConnect - Anonymous Mental Health Support for Students",
    description:
      "Safe, anonymous emotional support platform with AI chat, peer listeners, counselor sessions, journaling, and wellness tools for students.",
    url: "https://mind-connect.me",
    siteName: "MindConnect",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "https://mind-connect.me/og.png",
        width: 1200,
        height: 630,
        alt: "MindConnect - Anonymous Mental Health Support Platform for Students",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MindConnect - Mental Health Support Platform",
    description:
      "Anonymous support platform with AI, peers, and counselors for students.",
    site: "@mindconnect",
    creator: "@mindconnect",
    images: ["https://mind-connect.me/og.png"],
  },
  icons: {
    icon: "/mindconnect-logo.png",
    apple: "/mindconnect-logo.png",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "MindConnect",
    alternateName: [
      "MindConnect | AI, Peer & Counselor Support for Students",
      "MindConnect - Safe Mental Health Support Online",
      "MindConnect Student Support Platform",
    ],
    url: "https://mind-connect.me",
    description:
      "MindConnect is a modern mental health support platform designed for students who need safe, anonymous, and accessible emotional support. The platform combines AI-based chat support, trained peer listeners, and professional counselor escalation to provide layered assistance based on user needs. In addition to conversation support, MindConnect includes personal journaling, wellness activities, and community stories to help students manage stress, anxiety, and emotional challenges. The system is designed to provide early support before problems become serious, while maintaining privacy, safety, and scalability for institutions and student communities.",
    inLanguage: "en",
    areaServed: "IN",
    keywords: [
      "mental health support",
      "student mental health",
      "anonymous chat support",
      "ai mental health chatbot",
      "peer support platform",
      "online counseling support",
      "mental wellness tools",
      "stress relief for students",
      "college mental health",
      "emotional support platform",
    ],
    featureList: [
      "AI Emotional Chat Support",
      "Peer Listener Support",
      "Professional Counselor Escalation",
      "Anonymous Access",
      "Encrypted Personal Journal",
      "Wellness Games",
      "Story Sharing Community",
      "Risk Detection System",
      "Institution Membership Support",
      "Admin Safety Control",
      "Rating & Moderation System",
      "Mental Health Training Programs",
    ],
  };

  return (
    <html lang="en">
      <body className={`font-sans antialiased`} suppressHydrationWarning>
        <script
          type="application/ld+json"
          // JSON-LD improves search understanding of the platform and features.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <AuthProvider>{children}</AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}
