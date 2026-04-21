"use client";

import { useState, useEffect } from "react";
import { usePeerAuth } from "@/context/PeerAuthContext";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { PeerDashboard } from "@/components/peer/peer-dashboard";
import { PeerChatView } from "@/components/peer/peer-chat-view";

export default function PeerDashboardPage() {
  const { authenticated, loading } = usePeerAuth();
  const router = useRouter();
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !authenticated) {
      router.replace("/peer/login");
    }
  }, [loading, authenticated, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  if (!authenticated) {
    return null;
  }

  if (activeChatId) {
    return (
      <PeerChatView
        chatId={activeChatId}
        onBack={() => setActiveChatId(null)}
      />
    );
  }

  return <PeerDashboard onOpenChat={(chatId) => setActiveChatId(chatId)} />;
}
