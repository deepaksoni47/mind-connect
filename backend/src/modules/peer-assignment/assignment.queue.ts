import { getRedisClient } from "../../shared/redis/redis.client";

const CHAT_OFFER_PREFIX = "chat:offer:";
const PEER_OFFER_PREFIX = "peer:offer:";

export const assignmentQueue = {
  async tryLockChat(
    chatId: string,
    peerId: string,
    ttlSeconds: number,
  ): Promise<boolean> {
    const client = await getRedisClient();
    const result = await client.set(`${CHAT_OFFER_PREFIX}${chatId}`, peerId, {
      NX: true,
      EX: ttlSeconds,
    });
    return result === "OK";
  },

  async getChatOfferPeer(chatId: string): Promise<string | null> {
    const client = await getRedisClient();
    return client.get(`${CHAT_OFFER_PREFIX}${chatId}`);
  },

  async releaseChatLock(chatId: string): Promise<void> {
    const client = await getRedisClient();
    await client.del(`${CHAT_OFFER_PREFIX}${chatId}`);
  },

  async tryLockPeer(
    peerId: string,
    chatId: string,
    ttlSeconds: number,
  ): Promise<boolean> {
    const client = await getRedisClient();
    const result = await client.set(`${PEER_OFFER_PREFIX}${peerId}`, chatId, {
      NX: true,
      EX: ttlSeconds,
    });
    return result === "OK";
  },

  async releasePeerLock(peerId: string): Promise<void> {
    const client = await getRedisClient();
    await client.del(`${PEER_OFFER_PREFIX}${peerId}`);
  },

  async getPeerLock(peerId: string): Promise<string | null> {
    const client = await getRedisClient();
    return client.get(`${PEER_OFFER_PREFIX}${peerId}`);
  },
};
