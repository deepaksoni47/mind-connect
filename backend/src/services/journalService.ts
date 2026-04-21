import { v4 as uuidv4 } from "uuid";
import { JournalEntryModel } from "../models";
import {
  JournalEntryRequest,
  JournalEntryResponse,
  JournalEntrySummary,
} from "../types";

export const journalService = {
  createEntry(
    userId: string,
    payload: JournalEntryRequest,
  ): JournalEntryResponse {
    const entryId = uuidv4();
    const createdAt = new Date().toISOString();
    JournalEntryModel.create({
      entryId,
      userId,
      encryptedPayload: payload.encryptedPayload,
      iv: payload.iv,
      keyId: payload.keyId,
      createdAt,
    });
    return { entryId, createdAt };
  },

  listEntries(userId: string): JournalEntrySummary[] {
    return JournalEntryModel.findByUserId(userId).map((e) => ({
      entryId: e.entryId,
      createdAt: e.createdAt,
    }));
  },
};
