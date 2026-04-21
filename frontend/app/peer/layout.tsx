import React from "react";
import { PeerAuthProvider } from "@/context/PeerAuthContext";

export default function PeerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PeerAuthProvider>{children}</PeerAuthProvider>;
}
