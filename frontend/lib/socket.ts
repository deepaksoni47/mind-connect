"use client";

import { io, type Socket } from "socket.io-client";

const TOKEN_STORAGE_KEY = "mc_session_token";
const PEER_TOKEN_STORAGE_KEY = "mc_peer_token";

function getSocketBaseUrl() {
  // Always use the deployed backend for sockets to avoid proxy issues
  // unless a specific socket URL is provided
  return (
    process.env.NEXT_PUBLIC_SOCKET_URL ||
    "https://mindconnect-backend-4yen.onrender.com"
  );
}

function getStoredToken(): string | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }
  return window.localStorage.getItem(TOKEN_STORAGE_KEY) ?? undefined;
}

function getPeerToken(): string | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }
  return window.localStorage.getItem(PEER_TOKEN_STORAGE_KEY) ?? undefined;
}

/** User-side chat socket — namespace: /chat */
export function createChatSocket(): Socket {
  return io(`${getSocketBaseUrl()}/chat`, {
    transports: ["websocket"],
    withCredentials: true,
    auth: {
      token: getStoredToken(),
    },
  });
}

export function createCounselorSocket(): Socket {
  return io(`${getSocketBaseUrl()}/counselor-chat`, {
    transports: ["websocket"],
    withCredentials: true,
    // Counselors use cookie-based auth, so we might not need the LS token
    // But if the backend expects it, we might need to handle it.
    // For now assuming cookies.
  });
}

/** Peer assignment socket — namespace: /peer (receives chat offers) */
export function createPeerSocket(): Socket {
  return io(`${getSocketBaseUrl()}/peer`, {
    transports: ["websocket"],
    withCredentials: true,
    auth: {
      token: getPeerToken() ?? getStoredToken(),
    },
  });
}

/** Peer-side chat socket — namespace: /peer-chat (peer messaging, risk alerts) */
export function createPeerChatSocket(): Socket {
  return io(`${getSocketBaseUrl()}/peer-chat`, {
    transports: ["websocket"],
    withCredentials: true,
    auth: {
      token: getPeerToken() ?? getStoredToken(),
    },
  });
}

/** Counselor session events — namespace: /counselor-sessions */
export function createCounselorSessionsSocket(): Socket {
  return io(`${getSocketBaseUrl()}/counselor-sessions`, {
    transports: ["websocket"],
    withCredentials: true,
  });
}

/** Counselor escalation events — namespace: /counselor-escalations */
export function createCounselorEscalationsSocket(): Socket {
  return io(`${getSocketBaseUrl()}/counselor-escalations`, {
    transports: ["websocket"],
    withCredentials: true,
  });
}
