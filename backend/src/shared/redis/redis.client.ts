import { createClient } from "redis";
import { env } from "../../config";
import { logger } from "../../utils";

type RedisClient = ReturnType<typeof createClient>;

let client: RedisClient | null = null;
let connecting: Promise<RedisClient> | null = null;
let lastErrorAt = 0;

export async function getRedisClient(): Promise<RedisClient> {
  if (client && client.isOpen) {
    return client;
  }

  if (connecting) {
    return connecting;
  }

  connecting = (async () => {
    const instance = createClient({
      url: env.redisUrl,
      socket: {
        reconnectStrategy: (retries) => {
          if (retries > 5) {
            return new Error("Redis unavailable");
          }
          return Math.min(retries * 200, 2000);
        },
      },
    });

    instance.on("error", (err) => {
      const now = Date.now();
      if (now - lastErrorAt < 2000) {
        return;
      }
      lastErrorAt = now;
      const message = err?.message || String(err);
      logger.error("Redis client error", {
        metadata: { message, url: env.redisUrl },
      });
    });

    await instance.connect();
    client = instance;
    return instance;
  })();

  return connecting;
}
