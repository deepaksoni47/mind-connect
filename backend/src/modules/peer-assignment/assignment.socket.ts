import type { Server, Socket } from "socket.io";
import cookie from "cookie";
import { identityService } from "../identity/identity.service";
import { PeerProfileModel } from "../peer-auth/peerProfile.model";
import { assignmentEvents } from "./assignment.events";
import { peerAssignmentService } from "./assignment.service";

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

export function registerPeerAssignmentSocket(io: Server): void {
  const namespace = io.of("/peer");

  assignmentEvents.on("offer:created", (payload) => {
    namespace.to(`peer:${payload.peerId}`).emit("chat:offer", {
      chatId: payload.chatId,
      expiresIn: payload.expiresIn,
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

    const profile = await PeerProfileModel.findOne({
      userId: session.userId,
      trainingVerified: true,
    }).exec();

    if (!profile) {
      socket.disconnect(true);
      return;
    }

    socket.data.peerId = session.userId;
    socket.join(`peer:${session.userId}`);

    socket.on(
      "chat:offer:accept",
      async (payload: { chatId: string }, ack?: Ack) => {
        if (!socket.data.peerId) {
          safeAck(ack, false, "Not authenticated");
          return;
        }
        const result = await peerAssignmentService.acceptOffer(
          socket.data.peerId,
          payload.chatId,
        );
        safeAck(ack, result.ok, result.reason);
      },
    );

    socket.on(
      "chat:offer:decline",
      async (payload: { chatId: string }, ack?: Ack) => {
        if (!socket.data.peerId) {
          safeAck(ack, false, "Not authenticated");
          return;
        }
        const result = await peerAssignmentService.declineOffer(
          socket.data.peerId,
          payload.chatId,
        );
        safeAck(ack, result.ok, result.reason);
      },
    );
  });
}
