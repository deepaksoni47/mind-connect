import { getRedisClient } from "../../shared/redis/redis.client";
import { logger } from "../../utils";

const QUEUE_KEY = "peer:queue";

export const queueService = {
  async addPeer(peerId: string, score: number): Promise<void> {
    const client = await getRedisClient();
    await client.zAdd(QUEUE_KEY, [{ score, value: peerId }]);
  },

  async removePeer(peerId: string): Promise<void> {
    const client = await getRedisClient();
    await client.zRem(QUEUE_KEY, peerId);
  },

  async popNextPeer(): Promise<string | null> {
    const client = await getRedisClient();
    const result = await client.zPopMin(QUEUE_KEY);
    if (!result) {
      return null;
    }
    return result.value;
  },

  async peekNextPeer(): Promise<string | null> {
    const client = await getRedisClient();
    const result = await client.zRange(QUEUE_KEY, 0, 0);
    return result?.[0] ?? null;
  },

  async resetQueue(
    entries: Array<{ peerId: string; score: number }>,
  ): Promise<void> {
    const client = await getRedisClient();
    await client.del(QUEUE_KEY);
    if (entries.length === 0) {
      return;
    }
    await client.zAdd(
      QUEUE_KEY,
      entries.map((entry) => ({ score: entry.score, value: entry.peerId })),
    );
  },

  async assertAvailable(): Promise<void> {
    try {
      const client = await getRedisClient();
      await client.ping();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      logger.error("Redis unavailable", { metadata: { message } });
      throw new Error("Redis unavailable");
    }
  },
};
