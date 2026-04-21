import type { Server, Socket } from "socket.io";
import { identityService } from "../identity/identity.service";
import { chatService, actorFromSession } from "./chat.service";
import { chatEvents } from "./chat.events";
import cookie from "cookie";

const SESSION_COOKIE_NAME = "session_token";

type Ack = (payload: { ok: boolean; message?: string }) => void;

type SocketWithAuth = Socket & {
  data: {
    actor?: ReturnType<typeof actorFromSession>;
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

function safeAck(ack: Ack | undefined, ok: boolean, message?: string) {
  if (ack) {
    ack({ ok, message });
  }
}

export function registerChatSocket(io: Server): void {
  const namespace = io.of("/chat");

  chatEvents.on("message:new", (payload) => {
    namespace.to(payload.chatId).emit("message:new", payload);
  });

  chatEvents.on("chat:ended", (payload) => {
    namespace.to(payload.chatId).emit("chat:ended", payload);
  });

  chatEvents.on("chat:blocked", (payload) => {
    namespace.to(payload.chatId).emit("chat:blocked", payload);
  });

  chatEvents.on("chat:assigned", (payload) => {
    namespace.to(payload.chatId).emit("chat:assigned", payload);
  });

  namespace.on("connection", async (socket: SocketWithAuth) => {
    // Validate session token on connect; all events reuse service-layer auth.
    const token = getTokenFromSocket(socket);
    if (!token) {
      socket.disconnect(true);
      return;
    }

    const session = await identityService.resolveSession(token);
    if (!session) {
      socket.disconnect(true);
      return;
    }

    try {
      socket.data.actor = actorFromSession(session);
    } catch {
      socket.disconnect(true);
      return;
    }

    const handleJoin = async (chatId: string, ack?: Ack) => {
      try {
        if (!socket.data.actor) {
          safeAck(ack, false, "Not authenticated");
          return;
        }
        await chatService.getChat(chatId, socket.data.actor);
        socket.join(chatId);
        safeAck(ack, true);
      } catch (error) {
        const message = (error as Error).message ?? "Join failed";
        safeAck(ack, false, message);
      }
    };

    socket.on("join-chat", handleJoin);
    socket.on("chat:join", handleJoin);

    socket.on(
      "message:send",
      async (payload: { chatId: string; content: string }, ack?: Ack) => {
        try {
          if (!socket.data.actor) {
            safeAck(ack, false, "Not authenticated");
            return;
          }
          await chatService.sendMessage(
            payload.chatId,
            socket.data.actor,
            payload.content,
          );
          safeAck(ack, true);
        } catch (error) {
          const message = (error as Error).message ?? "Send failed";
          safeAck(ack, false, message);
        }
      },
    );

    socket.on("chat:end", async (chatId: string, ack?: Ack) => {
      try {
        if (!socket.data.actor) {
          safeAck(ack, false, "Not authenticated");
          return;
        }
        await chatService.endChat(chatId, socket.data.actor);
        safeAck(ack, true);
      } catch (error) {
        const message = (error as Error).message ?? "End failed";
        safeAck(ack, false, message);
      }
    });
  });
}
