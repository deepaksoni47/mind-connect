import { getApiBaseUrl } from "@/utils/env";

export type ApiClientOptions = {
  token?: string;
  headers?: Record<string, string>;
};

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  clientOptions: ApiClientOptions = {},
): Promise<T> {
  const url = `${getApiBaseUrl()}${path}`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...clientOptions.headers,
  };

  if (clientOptions.token) {
    headers.Authorization = `Bearer ${clientOptions.token}`;
  } else if (typeof window !== "undefined") {
    // Auto-attach stored session token when none is explicitly provided
    const storedToken = window.localStorage.getItem("mc_session_token");
    if (storedToken) {
      headers.Authorization = `Bearer ${storedToken}`;
    }
  }

  let lastError: Error | null = null;
  const isRetryable = !options.method || options.method === "GET";
  const maxRetriesForRequest = isRetryable ? MAX_RETRIES : 1;

  for (let attempt = 1; attempt <= maxRetriesForRequest; attempt++) {
    try {
      const response = await fetch(url, {
        ...options,
        headers,
        mode: "cors",
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        const details = await response.json().catch(() => undefined);
        const serverMsg =
          details?.message || details?.error || "API request failed";
        throw new ApiError(
          `${serverMsg} (HTTP ${response.status})`,
          response.status,
          details,
        );
      }

      const json = (await response.json()) as any;
      console.log(`[API] ${path} response:`, json);

      if (json.success === false) {
        throw new ApiError(
          json.message || "API reported failure",
          response.status,
          json,
        );
      }

      if (json.data === undefined) {
        return json as T;
      }

      return json.data as T;
    } catch (error) {
      lastError = error as Error;

      // If it's a network error (backend sleeping), retry
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        console.log(
          `[API] Attempt ${attempt}/${maxRetriesForRequest} failed, backend may be waking up...`,
        );
        if (attempt < maxRetriesForRequest) {
          await sleep(RETRY_DELAY_MS * attempt);
          continue;
        }
      }

      // If it's an ApiError, don't retry
      if (error instanceof ApiError) {
        throw error;
      }
    }
  }

  // All retries exhausted
  throw new ApiError(
    `Connection failed (Status: Unknown): ${lastError?.message || "Failed to fetch"}\n\nAPI URL: ${getApiBaseUrl()}\n\nThe backend server may be temporarily unavailable or waking up.\nPlease wait a moment and try again.`,
    0,
    { originalError: lastError?.message },
  );
}

export const apiClient = {
  get<T>(path: string, options?: ApiClientOptions) {
    return request<T>(path, { method: "GET" }, options);
  },
  post<T, B>(path: string, body: B, options?: ApiClientOptions) {
    return request<T>(
      path,
      { method: "POST", body: JSON.stringify(body) },
      options,
    );
  },
  put<T, B>(path: string, body: B, options?: ApiClientOptions) {
    return request<T>(
      path,
      { method: "PUT", body: JSON.stringify(body) },
      options,
    );
  },
  delete<T>(path: string, options?: ApiClientOptions) {
    return request<T>(path, { method: "DELETE" }, options);
  },
};
