import type { Server, Socket } from "socket.io";
import cookie from "cookie";
import { identityService } from "../identity/identity.service";
import { peerChatService } from "./peerChat.service";
import { chatEvents } from "../chat/chat.events";

const SESSION_COOKIE_NAME = "session_token";

type Ack = (payload: { ok: boolean; message?: string }) => void;

type SocketWithAuth = Socket & {
  data: {
    peerId?: string;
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

export function registerPeerChatSocket(io: Server): void {
  const namespace = io.of("/peer-chat");

  chatEvents.on("message:new", (payload) => {
    if (payload.senderType === "peer") {
      return;
    }
    namespace.to(payload.chatId).emit("chat:message:new", {
      id: payload.messageId,
      senderType: payload.senderType,
      content: payload.content,
      createdAt: payload.createdAt,
    });
  });

  namespace.on("connection", async (socket: SocketWithAuth) => {
    const token = getTokenFromSocket(socket);
    if (!token) {
      socket.disconnect(true);
      return;
    }

    const session = await identityService.resolveSession(token);
    if (!session || session.role !== "peer" || !session.userId) {
      socket.disconnect(true);
      return;
    }

    socket.data.peerId = session.userId;

    socket.on("chat:join", async (payload: { chatId: string }, ack?: Ack) => {
      try {
        if (!socket.data.peerId) {
          safeAck(ack, false, "Not authenticated");
          return;
        }
        await peerChatService.joinChat(socket.data.peerId, payload.chatId);
        socket.join(payload.chatId);
        safeAck(ack, true);
      } catch (error) {
        const message = (error as Error).message ?? "Join failed";
        safeAck(ack, false, message);
      }
    });

    socket.on(
      "chat:message:send",
      async (payload: { chatId: string; content: string }, ack?: Ack) => {
        try {
          if (!socket.data.peerId) {
            safeAck(ack, false, "Not authenticated");
            return;
          }
          const message = await peerChatService.sendMessage(
            socket.data.peerId,
            payload.chatId,
            payload.content,
          );
          namespace.to(payload.chatId).emit("chat:message:new", message);
          safeAck(ack, true);
        } catch (error) {
          const message = (error as Error).message ?? "Send failed";
          safeAck(ack, false, message);
        }
      },
    );

    socket.on("chat:end", async (payload: { chatId: string }, ack?: Ack) => {
      try {
        if (!socket.data.peerId) {
          safeAck(ack, false, "Not authenticated");
          return;
        }
        await peerChatService.endChat(socket.data.peerId, payload.chatId);
        namespace.to(payload.chatId).emit("chat:ended", {
          chatId: payload.chatId,
        });
        safeAck(ack, true);
      } catch (error) {
        const message = (error as Error).message ?? "End failed";
        safeAck(ack, false, message);
      }
    });
  });
}
