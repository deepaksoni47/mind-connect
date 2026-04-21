import { apiClient } from "@/services/apiClient";
import type {
  CommunityStoriesResponse,
  CommunityStoryCategory,
  CreateCommunityStoryRequest,
  CreateCommunityStoryResponse,
} from "@/services/types";

export const storiesService = {
  listStories(params?: {
    category?: CommunityStoryCategory;
    page?: number;
    limit?: number;
    token?: string;
  }) {
    const searchParams = new URLSearchParams();

    if (params?.category) {
      searchParams.set("category", params.category);
    }
    if (params?.page) {
      searchParams.set("page", String(params.page));
    }
    if (params?.limit) {
      searchParams.set("limit", String(params.limit));
    }

    const query = searchParams.toString();
    return apiClient.get<CommunityStoriesResponse>(
      `/community/posts${query ? `?${query}` : ""}`,
      { token: params?.token },
    );
  },

  createStory(payload: CreateCommunityStoryRequest, options?: { token?: string }) {
    return apiClient.post<CreateCommunityStoryResponse, CreateCommunityStoryRequest>(
      "/community/posts",
      payload,
      { token: options?.token },
    );
  },
};
