import type { Server } from "socket.io";
import { ChatSessionModel } from "../chat/chat.model";
import { env } from "../../config";
import { sessionEvents } from "./sessionStart.events";

const DEFAULT_SCAN_INTERVAL_MS = 60_000;
const recentNotifications = new Map<string, number>();

function shouldNotify(sessionId: string, now: number) {
  const last = recentNotifications.get(sessionId);
  if (!last) {
    return true;
  }
  return now - last > DEFAULT_SCAN_INTERVAL_MS;
}

export function startCounselorSessionNotifier(io: Server): void {
  void io;
  setInterval(async () => {
    const now = new Date();
    const windowEnd = new Date(
      now.getTime() + env.counselorSessionNotifyMinutes * 60_000,
    );

    const sessions = await ChatSessionModel.find({
      type: "counselor",
      status: "scheduled",
      scheduledAt: { $gte: now, $lte: windowEnd },
    })
      .select({ _id: 1, counselorId: 1, scheduledAt: 1 })
      .lean()
      .exec();

    const nowMs = Date.now();

    for (const session of sessions) {
      if (!session.counselorId || !session.scheduledAt) {
        continue;
      }

      const sessionId = session._id.toString();
      if (!shouldNotify(sessionId, nowMs)) {
        continue;
      }

      recentNotifications.set(sessionId, nowMs);

      sessionEvents.emit("session:upcoming", {
        sessionId,
        counselorId: session.counselorId.toString(),
        scheduledAt: new Date(session.scheduledAt).toISOString(),
      });
    }
  }, DEFAULT_SCAN_INTERVAL_MS);
}
