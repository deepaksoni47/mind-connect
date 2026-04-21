import { JournalEntryModel } from "./journal.model";
import { generateAiReflection } from "../ai/ai.gateway";

export type JournalEntryPayload = {
  encryptedPayload: string;
  iv: string;
  keyId: string;
};

export type JournalEntryView = {
  id: string;
  encryptedPayload: string;
  iv: string;
  keyId: string;
  createdAt: string;
  updatedAt: string;
};

export const journalService = {
  async createEntry(ownerSessionId: string, payload: JournalEntryPayload) {
    const entry = await JournalEntryModel.create({
      ownerSessionId,
      encryptedContent: payload.encryptedPayload,
      iv: payload.iv,
      keyId: payload.keyId,
      aiOptIn: false, // Client-side encrypted content can't be analyzed by AI
    });

    return {
      id: entry._id.toString(),
      createdAt: entry.createdAt.toISOString(),
    };
  },

  async listEntries(ownerSessionId: string): Promise<JournalEntryView[]> {
    const entries = await JournalEntryModel.find({ ownerSessionId })
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    return entries.map((entry) => ({
      id: entry._id.toString(),
      encryptedPayload: entry.encryptedContent,
      iv: entry.iv,
      keyId: entry.keyId || "default-key",
      createdAt: entry.createdAt.toISOString(),
      updatedAt: entry.updatedAt.toISOString(),
    }));
  },

  async updateEntry(
    ownerSessionId: string,
    entryId: string,
    payload: JournalEntryPayload,
  ) {
    const entry = await JournalEntryModel.findOneAndUpdate(
      { _id: entryId, ownerSessionId },
      {
        encryptedContent: payload.encryptedPayload,
        iv: payload.iv,
        keyId: payload.keyId,
      },
      { new: true },
    ).exec();

    if (!entry) {
      throw Object.assign(new Error("Journal entry not found"), {
        status: 404,
      });
    }

    return {
      id: entry._id.toString(),
      createdAt: entry.createdAt.toISOString(),
    };
  },

  async deleteEntry(ownerSessionId: string, entryId: string): Promise<void> {
    const result = await JournalEntryModel.deleteOne({
      _id: entryId,
      ownerSessionId,
    }).exec();

    if (result.deletedCount === 0) {
      throw Object.assign(new Error("Journal entry not found"), {
        status: 404,
      });
    }
  },

  async generateReflection(ownerSessionId: string, entryId: string) {
    // Since content is client-side encrypted, backend cannot generate AI reflections
    // This would need to be handled client-side or user would need to send decrypted content
    throw Object.assign(
      new Error("AI reflection requires client-side decryption and submission"),
      { status: 501 },
    );
  },
};
