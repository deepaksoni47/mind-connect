import { apiClient, ApiClientOptions } from "@/services/apiClient";
import {
  JournalEntryRequest,
  JournalEntryResponse,
  JournalEntrySummary,
} from "@/services/types";

export const journalService = {
  createEntry(payload: JournalEntryRequest, options?: ApiClientOptions) {
    return apiClient.post<JournalEntryResponse, JournalEntryRequest>(
      "/journal/entries",
      payload,
      options,
    );
  },
  listEntries(options?: ApiClientOptions) {
    // URL updated to match doc (GET /journal/entries)
    // Response is JournalEntrySummary[]
    return apiClient.get<JournalEntrySummary[]>("/journal/entries", options);
  },
  updateEntry(
    entryId: string,
    payload: JournalEntryRequest,
    options?: ApiClientOptions,
  ) {
    return apiClient.put<JournalEntryResponse, JournalEntryRequest>(
      `/journal/${entryId}`,
      payload,
      options,
    );
  },
  deleteEntry(entryId: string, options?: ApiClientOptions) {
    return apiClient.delete<{ deleted: boolean }>(
      `/journal/${entryId}`,
      options,
    );
  },
};
