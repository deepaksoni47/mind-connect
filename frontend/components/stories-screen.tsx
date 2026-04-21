"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  Clock,
  Loader2,
  Plus,
  Send,
  CheckCircle,
} from "lucide-react";
import { storiesService } from "@/services/storiesService";
import type {
  CommunityStory,
  CommunityStoryCategory,
  CreateCommunityStoryRequest,
} from "@/services/types";

interface StoriesScreenProps {
  onNavigateToJournal?: () => void;
  initialView?: "list" | "create" | "detail";
}

const CATEGORIES: CommunityStoryCategory[] = [
  "Academic stress",
  "Anxiety",
  "Addiction",
  "Relationships",
  "Career pressure",
  "Self-esteem",
];

type StoriesView = "list" | "detail" | "create";

const EMPTY_FORM: CreateCommunityStoryRequest = {
  category: "Anxiety",
  title: "",
  description: "",
  content: "",
  tags: [],
};

export function StoriesScreen({
  onNavigateToJournal,
  initialView = "list",
}: StoriesScreenProps) {
  const [view, setView] = useState<StoriesView>("list");
  const [stories, setStories] = useState<CommunityStory[]>([]);
  const [selectedStory, setSelectedStory] = useState<CommunityStory | null>(
    null,
  );
  const [selectedCategory, setSelectedCategory] = useState<
    CommunityStoryCategory | "All"
  >("All");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [formData, setFormData] =
    useState<CreateCommunityStoryRequest>(EMPTY_FORM);
  const [tagsInput, setTagsInput] = useState("");

  useEffect(() => {
    const initial =
      typeof window !== "undefined" &&
      sessionStorage.getItem("stories_initial_view") === "create"
        ? "create"
        : initialView;
    setView(initial);
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("stories_initial_view");

      // Deep-link to a specific story from home screen
      const selectedStoryJson = sessionStorage.getItem("stories_selected_story");
      if (selectedStoryJson) {
        try {
          const story = JSON.parse(selectedStoryJson) as CommunityStory;
          setSelectedStory(story);
          setView("detail");
        } catch {
          // ignore parse errors
        }
        sessionStorage.removeItem("stories_selected_story");
      }
    }
  }, [initialView]);

  useEffect(() => {
    void loadStories(selectedCategory === "All" ? undefined : selectedCategory);
  }, [selectedCategory]);

  async function loadStories(category?: CommunityStoryCategory) {
    setLoading(true);
    setError(null);
    try {
      const data = await storiesService.listStories({ category, limit: 50 });
      setStories(data.items);
    } catch (loadError) {
      console.error("Failed to load stories:", loadError);
      setError("Failed to load community stories. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function parseTags(input: string): string[] {
    return Array.from(
      new Set(
        input
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      ),
    ).slice(0, 10);
  }

  async function handleSubmitStory() {
    if (formData.title.trim().length < 3) {
      alert("Please enter a title with at least 3 characters.");
      return;
    }
    if (formData.description.trim().length < 10) {
      alert("Please enter a description with at least 10 characters.");
      return;
    }
    if (formData.content.trim().length < 20) {
      alert("Please enter at least 20 characters for the story.");
      return;
    }

    setSubmitting(true);
    try {
      await storiesService.createStory({
        ...formData,
        tags: parseTags(tagsInput),
      });
      setSubmitSuccess(true);
      setFormData(EMPTY_FORM);
      setTagsInput("");
      await loadStories(
        selectedCategory === "All" ? undefined : selectedCategory,
      );
      window.setTimeout(() => {
        setSubmitSuccess(false);
        setView("list");
      }, 1500);
    } catch (submitError) {
      console.error("Failed to create story:", submitError);
      alert("Failed to publish your story. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (view === "detail" && selectedStory) {
    return (
      <div className="min-h-screen flex flex-col bg-background pb-24 lg:pb-12">
        <div className="px-4 md:px-6 lg:px-8 pt-6 pb-4 border-b border-border">
          <div className="max-w-3xl mx-auto">
            <button
              onClick={() => {
                setSelectedStory(null);
                setView("list");
              }}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
            >
              <ChevronLeft size={18} />
              Back to Stories
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 md:px-6 lg:px-8 py-8">
          <div className="max-w-3xl mx-auto">
            <div className="mb-8">
              <h1 className="text-4xl font-semibold text-foreground mb-3 leading-tight">
                {selectedStory.title}
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed mb-4">
                {selectedStory.description}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
                  {selectedStory.category}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={14} />
                  {new Date(
                    selectedStory.publishedAt ?? selectedStory.createdAt,
                  ).toLocaleDateString()}
                </span>
                <span>{selectedStory.authorRole ?? "community"}</span>
                <span>Anonymous</span>
              </div>
            </div>

            {selectedStory.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {selectedStory.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-medium px-3 py-1 rounded-full bg-muted text-muted-foreground"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="prose prose-sm max-w-none mb-12">
              <p className="text-lg leading-relaxed text-foreground whitespace-pre-wrap">
                {selectedStory.content}
              </p>
            </div>

            <div className="flex flex-col gap-3 pt-8 border-t border-border">
              <button
                onClick={() => {
                  const journalEntry = `Reflecting on: "${selectedStory.title}"\n\n${selectedStory.content}`;
                  sessionStorage.setItem(
                    "journal_reflection_data",
                    JSON.stringify({ content: journalEntry }),
                  );
                  onNavigateToJournal?.();
                }}
                className="w-full py-3 px-4 rounded-xl bg-secondary/10 text-secondary hover:bg-secondary/20 transition-colors font-medium"
              >
                Reflect Privately
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === "create") {
    return (
      <div className="min-h-screen flex flex-col bg-background pb-24 lg:pb-12">
        <div className="px-4 md:px-6 lg:px-8 pt-6 pb-4 border-b border-border">
          <div className="max-w-3xl mx-auto">
            <button
              onClick={() => setView("list")}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
            >
              <ChevronLeft size={18} />
              Back
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 md:px-6 lg:px-8 py-8">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-4xl font-semibold text-foreground mb-2">
              Share Your Story
            </h1>
            <p className="text-muted-foreground mb-8">
              Community stories are available for users, peers, and counselors.
              Every post is reviewed before publishing.
            </p>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-3">
                  Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      title: event.target.value,
                    }))
                  }
                  placeholder="Give your story a clear title"
                  className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  disabled={submitting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-3">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      category: event.target.value as CommunityStoryCategory,
                    }))
                  }
                  className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  disabled={submitting}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-3">
                  Short Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  placeholder="A short preview for the story card"
                  className="w-full h-24 px-4 py-3 rounded-xl bg-card border border-border text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                  disabled={submitting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-3">
                  Story
                </label>
                <textarea
                  value={formData.content}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      content: event.target.value,
                    }))
                  }
                  placeholder="Share the experience, what helped, and what others should know."
                  className="w-full h-40 px-4 py-3 rounded-xl bg-card border border-border text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                  disabled={submitting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-3">
                  Tags
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(event) => setTagsInput(event.target.value)}
                  placeholder="recovery, coping, support"
                  className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  disabled={submitting}
                />
              </div>

              <div className="p-6 rounded-2xl bg-primary/8 border border-border">
                <p className="text-sm text-foreground leading-relaxed">
                  Please avoid graphic descriptions or harmful instructions. The
                  moderation flow checks stories before they become public.
                </p>
              </div>

              <button
                onClick={handleSubmitStory}
                disabled={submitting}
                className={`w-full py-4 px-6 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-md ${
                  submitSuccess
                    ? "bg-primary/20 text-primary"
                    : "bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50"
                }`}
              >
                {submitting ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Publishing...
                  </>
                ) : submitSuccess ? (
                  <>
                    <CheckCircle size={20} />
                    Story Submitted
                  </>
                ) : (
                  <>
                    <Send size={20} />
                    Share Story
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background pb-24 lg:pb-12">
      <div className="px-4 md:px-6 lg:px-8 pt-8 md:pt-12 pb-6 md:pb-8">
        <div className="max-w-5xl mx-auto flex items-start justify-between gap-4">
          <div>
            <h1 className="text-5xl md:text-6xl font-semibold text-foreground leading-tight">
              Stories
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mt-4">
              Community posts from users, peers, and counselors.
            </p>
          </div>
          <button
            onClick={() => setView("create")}
            className="mt-2 p-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity shadow-md"
            aria-label="Create new story"
          >
            <Plus size={24} />
          </button>
        </div>
      </div>

      <div className="px-4 md:px-6 lg:px-8 mb-6">
        <div className="max-w-5xl mx-auto flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory("All")}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
              selectedCategory === "All"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-foreground border-border"
            }`}
          >
            All
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                selectedCategory === category
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-border"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 md:px-6 lg:px-8 mb-8">
        <div className="max-w-5xl mx-auto p-6 rounded-2xl bg-muted border border-border">
          <p className="text-sm text-foreground leading-relaxed">
            Stories focus on coping, growth, and support. Content is moderated
            for safety before publication.
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 md:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2
                size={24}
                className="animate-spin text-muted-foreground"
              />
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">{error}</p>
              <button
                onClick={() =>
                  void loadStories(
                    selectedCategory === "All" ? undefined : selectedCategory,
                  )
                }
                className="px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
              >
                Retry
              </button>
            </div>
          ) : stories.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                No stories yet. Be the first to share.
              </p>
              <button
                onClick={() => setView("create")}
                className="px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
              >
                Share Your Story
              </button>
            </div>
          ) : (
            stories.map((story) => (
              <button
                key={story.id}
                onClick={() => {
                  setSelectedStory(story);
                  setView("detail");
                }}
                className="w-full p-8 rounded-2xl bg-card border border-border shadow-md hover:shadow-lg transition-all text-left"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
                      {story.category}
                    </span>
                    {story.authorRole && (
                      <span className="text-xs text-muted-foreground capitalize">
                        {story.authorRole}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-2xl font-semibold text-foreground line-clamp-2">
                      {story.title}
                    </h3>
                    <p className="text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                      {story.description}
                    </p>
                  </div>

                  {story.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {story.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="text-xs font-medium px-3 py-1 rounded-full bg-muted text-muted-foreground"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock size={14} />
                      {new Date(
                        story.publishedAt ?? story.createdAt,
                      ).toLocaleDateString([], {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Anonymous
                    </span>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
