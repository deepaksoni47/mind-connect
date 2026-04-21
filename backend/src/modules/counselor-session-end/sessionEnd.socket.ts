import type { Server } from "socket.io";
import { sessionEndEvents } from "./sessionEnd.events";

export function registerCounselorSessionEndSocket(io: Server): void {
  const counselorNamespace = io.of("/counselor-sessions");
  const chatNamespace = io.of("/chat");

  sessionEndEvents.on("session:ended", (payload) => {
    counselorNamespace
      .to(`counselor:${payload.counselorId}`)
      .emit("session:ended", { sessionId: payload.sessionId });

    chatNamespace.to(payload.sessionId).emit("session:ended", {
      sessionId: payload.sessionId,
      message: "Your session has concluded. Take care.",
    });
  });
}
