import app from "./app";
import { env } from "./config";
import { logger } from "./utils";
import mongoose from "mongoose";
import { createServer } from "http";
import { Server } from "socket.io";
import { registerChatSocket } from "./modules/chat/chat.socket";
import { registerModeratorHooks } from "./modules/moderator/moderator.hooks";
import { registerSupportHooks } from "./modules/support/support.hooks";
import { registerToolHooks } from "./modules/tools/tool.hooks";
import { availabilityService } from "./modules/peer-availability/availability.service";
import {
  registerPeerAssignmentHooks,
  registerPeerAssignmentSocket,
} from "./modules/peer-assignment";
import { registerPeerChatSocket } from "./modules/peer-chat";
import {
  registerEscalationHooks,
  registerEscalationSocket,
} from "./modules/peer-escalation";
import { registerCounselorSessionSocket } from "./modules/counselor-session-start/sessionStart.socket";
import { startCounselorSessionNotifier } from "./modules/counselor-session-start/sessionNotifier.job";
import { registerCounselorChatSocket } from "./modules/counselor-chat/counselorChat.socket";
import { registerCounselorEscalationSocket } from "./modules/counselor-escalation/escalation.socket";
import { registerCounselorCrisisSocket } from "./modules/counselor-crisis/crisis.socket";
import { registerCounselorSessionEndSocket } from "./modules/counselor-session-end/sessionEnd.socket";

async function startServer() {
  if (!env.databaseUrl) {
    logger.error("DATABASE_URL is required for MongoDB connection");
    process.exit(1);
  }

  try {
    await mongoose.connect(env.databaseUrl);
    logger.info("MongoDB connected");
    try {
      await availabilityService.rebuildQueueFromDb();
      logger.info("Peer availability queue rebuilt");
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      logger.error("Failed to rebuild peer availability queue", {
        metadata: { error: message },
      });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;
    logger.error("Failed to connect to MongoDB", {
      metadata: { error: message, stack },
    });
    process.exit(1);
  }

  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: env.corsOrigin,
      credentials: true,
    },
  });

  registerModeratorHooks();
  registerSupportHooks();
  registerToolHooks();
  registerPeerAssignmentHooks();
  registerChatSocket(io);
  registerPeerAssignmentSocket(io);
  registerPeerChatSocket(io);
  registerEscalationHooks();
  registerEscalationSocket(io);
  registerCounselorSessionSocket(io);
  startCounselorSessionNotifier(io);
  registerCounselorChatSocket(io);
  registerCounselorEscalationSocket(io);
  registerCounselorCrisisSocket(io);
  registerCounselorSessionEndSocket(io);

  httpServer.listen(env.port, () => {
    logger.info(`MindConnect API running on http://localhost:${env.port}`);
    logger.info(`Environment: ${env.nodeEnv}`);
  });
}

startServer().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;
  logger.error("Server startup failed", {
    metadata: { error: message, stack },
  });
  process.exit(1);
});
