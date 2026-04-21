import type { Server } from "socket.io";
import { chatEvents } from "../chat/chat.events";

export function registerEscalationSocket(io: Server): void {
  const peerNamespace = io.of("/peer-chat");
  const userNamespace = io.of("/chat");

  chatEvents.on("chat:risk:alert", (payload) => {
    peerNamespace.to(payload.chatId).emit("chat:risk:alert", payload);
  });

  chatEvents.on("chat:locked", (payload) => {
    peerNamespace.to(payload.chatId).emit("chat:locked", payload);
  });

  chatEvents.on("chat:escalation", (payload) => {
    userNamespace.to(payload.chatId).emit("chat:escalation", payload);
  });
}
