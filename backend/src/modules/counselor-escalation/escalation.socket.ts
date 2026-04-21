import type { Server, Socket } from "socket.io";
import cookie from "cookie";
import { identityService } from "../identity/identity.service";
import { CounselorProfileModel } from "../counselor-auth/counselorProfile.model";
import { escalationEvents } from "./escalation.events";

const SESSION_COOKIE_NAME = "session_token";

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

export function registerCounselorEscalationSocket(io: Server): void {
  const counselorNamespace = io.of("/counselor-escalations");
  const chatNamespace = io.of("/chat");

  escalationEvents.on("escalation:assigned", (payload) => {
    counselorNamespace
      .to(`counselor:${payload.counselorId}`)
      .emit("escalation:assigned", {
        chatId: payload.chatId,
        riskLevel: payload.riskLevel,
      });
  });

  escalationEvents.on("escalation:accepted", (payload) => {
    chatNamespace.to(payload.chatId).emit("escalation:accepted", {
      chatId: payload.chatId,
      message: payload.message,
    });
  });

  counselorNamespace.on("connection", async (socket: SocketWithAuth) => {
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
    socket.join(`counselor:${session.userId}`);
  });
}
