import type { Server, Socket } from "socket.io";
import cookie from "cookie";
import { identityService } from "../identity/identity.service";
import { crisisEvents } from "./crisis.events";

const SESSION_COOKIE_NAME = "session_token";

type SocketWithAuth = Socket & {
  data: {
    adminId?: string;
  };
};

function getTokenFromSocket(socket: Socket): string | null {
  const authToken = socket.handshake.auth?.token as string | undefined;
  if (authToken) {
    return authToken;
  }

  const header = socket.handshake.headers.authorization;
  if (typeof header === "string" && header.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }

  const cookieHeader = socket.handshake.headers.cookie;
  if (typeof cookieHeader === "string") {
    const parsed = cookie.parse(cookieHeader);
    const token = parsed[SESSION_COOKIE_NAME];
    if (token) {
      return token;
    }
  }

  return null;
}

export function registerCounselorCrisisSocket(io: Server): void {
  const chatNamespace = io.of("/chat");
  const adminNamespace = io.of("/crisis-admin");

  crisisEvents.on("crisis:message", (payload) => {
    chatNamespace.to(payload.chatId).emit("crisis:message", {
      chatId: payload.chatId,
      content: payload.content,
    });
  });

  crisisEvents.on("chat:freeze", (payload) => {
    chatNamespace.to(payload.chatId).emit("chat:freeze", payload);
  });

  crisisEvents.on("crisis:alert", (payload) => {
    adminNamespace.to("admins").emit("crisis:alert", payload);
  });

  adminNamespace.on("connection", async (socket: SocketWithAuth) => {
    const token = getTokenFromSocket(socket);
    if (!token) {
      socket.disconnect(true);
      return;
    }

    const session = await identityService.resolveSession(token);
    if (!session || session.role !== "admin" || !session.userId) {
      socket.disconnect(true);
      return;
    }

    socket.data.adminId = session.userId;
    socket.join("admins");
  });
}
