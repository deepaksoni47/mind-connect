import type { Server, Socket } from "socket.io";
import cookie from "cookie";
import { identityService } from "../identity/identity.service";
import { CounselorProfileModel } from "../counselor-auth/counselorProfile.model";
import { counselorChatService } from "./counselorChat.service";
import { chatEvents } from "../chat/chat.events";

const SESSION_COOKIE_NAME = "session_token";

type Ack = (payload: { ok: boolean; message?: string }) => void;

type SocketWithAuth = Socket & {
  data: {
    counselorId?: string;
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

export function registerCounselorChatSocket(io: Server): void {
  const namespace = io.of("/counselor-chat");

  chatEvents.on("message:new", (payload) => {
    namespace.to(payload.chatId).emit("session:message:new", {
      messageId: payload.messageId,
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
    if (!session || session.role !== "counselor" || !session.userId) {
      socket.disconnect(true);
      return;
    }

    const profile = await CounselorProfileModel.findOne({
      userId: session.userId,
    }).exec();

    const licenseVerified =
      profile?.licenseVerified || profile?.isVerified === true;
    const isSuspended =
      profile?.isSuspended === true || profile?.isActive === false;

    if (!profile || !licenseVerified || isSuspended) {
      socket.disconnect(true);
      return;
    }

    socket.data.counselorId = session.userId;

    socket.on(
      "session:join",
      async (payload: { sessionId: string }, ack?: Ack) => {
        try {
          if (!socket.data.counselorId) {
            safeAck(ack, false, "Not authenticated");
            return;
          }

          await counselorChatService.joinSession(
            socket.data.counselorId,
            payload.sessionId,
          );

          socket.join(payload.sessionId);
          safeAck(ack, true);
        } catch (error) {
          const message = (error as Error).message ?? "Join failed";
          safeAck(ack, false, message);
        }
      },
    );

    socket.on(
      "session:message:send",
      async (payload: { sessionId: string; content: string }, ack?: Ack) => {
        try {
          if (!socket.data.counselorId) {
            safeAck(ack, false, "Not authenticated");
            return;
          }

          await counselorChatService.sendMessage(
            socket.data.counselorId,
            payload.sessionId,
            payload.content,
          );
          safeAck(ack, true);
        } catch (error) {
          const message = (error as Error).message ?? "Send failed";
          safeAck(ack, false, message);
        }
      },
    );

    socket.on(
      "session:system:message",
      async (payload: { sessionId: string; content: string }, ack?: Ack) => {
        try {
          if (!socket.data.counselorId) {
            safeAck(ack, false, "Not authenticated");
            return;
          }

          await counselorChatService.sendMessage(
            socket.data.counselorId,
            payload.sessionId,
            payload.content,
            "system",
          );
          safeAck(ack, true);
        } catch (error) {
          const message = (error as Error).message ?? "Send failed";
          safeAck(ack, false, message);
        }
      },
    );
  });
}
