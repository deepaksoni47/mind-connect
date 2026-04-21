export interface JournalEntry {
  entryId: string;
  userId: string;
  encryptedPayload: string;
  iv: string;
  keyId: string;
  createdAt: string;
}

const entries = new Map<string, JournalEntry>();
const userIndex = new Map<string, string[]>(); // userId → entryIds

export const JournalEntryModel = {
  create(entry: JournalEntry): JournalEntry {
    entries.set(entry.entryId, entry);
    const list = userIndex.get(entry.userId) ?? [];
    list.push(entry.entryId);
    userIndex.set(entry.userId, list);
    return entry;
  },

  findById(entryId: string): JournalEntry | undefined {
    return entries.get(entryId);
  },

  findByUserId(userId: string): JournalEntry[] {
    const ids = userIndex.get(userId) ?? [];
    return ids.map((id) => entries.get(id)!).filter(Boolean);
  },
};
