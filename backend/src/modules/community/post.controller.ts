import { Request, Response, NextFunction } from "express";
import { PublicPostModel, COMMUNITY_CATEGORIES } from "./post.model";
import { moderationService } from "./moderation.service";
import { successResponse } from "../../utils/apiResponse";

function resolveAuthorOwnerId(req: Request): string {
  if (!req.auth) {
    throw Object.assign(new Error("Not authenticated"), { status: 401 });
  }

  if (req.auth.role === "admin") {
    throw Object.assign(new Error("Admins cannot author posts"), {
      status: 403,
    });
  }

  return req.auth.role === "anonymous"
    ? req.auth.sessionId
    : (req.auth.userId ?? req.auth.sessionId);
}

function sanitizeTags(tags: string[] | undefined): string[] {
  if (!tags || tags.length === 0) {
    return [];
  }

  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const tag of tags) {
    const trimmed = tag.trim();
    if (!trimmed) {
      continue;
    }

    const key = trimmed.toLowerCase();
    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    normalized.push(trimmed);
  }

  return normalized;
}

function deriveTitle(title: string | undefined, category: string): string {
  const trimmed = title?.trim();
  return trimmed && trimmed.length >= 3
    ? trimmed
    : `Story about ${category.toLowerCase()}`;
}

function deriveDescription(
  description: string | undefined,
  content: string,
): string {
  const trimmed = description?.trim();
  if (trimmed && trimmed.length >= 10) {
    return trimmed;
  }

  const collapsed = content.replace(/\s+/g, " ").trim();
  return collapsed.length <= 160 ? collapsed : `${collapsed.slice(0, 157)}...`;
}

export const postController = {
  async createPost(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      if (!req.auth) {
        throw Object.assign(new Error("Not authenticated"), { status: 401 });
      }

      const { category, title, description, content, tags } = req.body as {
        category: (typeof COMMUNITY_CATEGORIES)[number];
        title: string;
        description: string;
        content: string;
        tags?: string[];
      };

      let authorUsername = "Anonymous";
      let authorId: string | undefined;
      const authorOwnerId = resolveAuthorOwnerId(req);

      if (req.auth.userId) {
        const user = await PublicPostModel.db
          .model("User")
          .findById(req.auth.userId)
          .exec();
        if (user) {
          authorUsername = user.username || user.name || "Anonymous";
          authorId = user._id.toString();
        }
      }

      const post = await PublicPostModel.create({
        authorId,
        authorRole: req.auth.role,
        authorUsername,
        authorOwnerId,
        authorSessionId: req.auth.sessionId,
        category,
        title: deriveTitle(title, category),
        description: deriveDescription(description, content),
        content,
        tags: sanitizeTags(tags),
        moderationStatus: "pending",
      });

      const decision = await moderationService.moderatePost(
        post._id.toString(),
      );

      res.status(201).json(
        successResponse(
          {
            id: post._id.toString(),
            moderationStatus: decision?.status ?? "pending",
            authorRole: post.authorRole,
          },
          "Post submitted",
        ),
      );
    } catch (error) {
      next(error);
    }
  },

  async listPosts(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const page = Number.parseInt(String(req.query.page ?? "1"), 10) || 1;
      const limit = Number.parseInt(String(req.query.limit ?? "20"), 10) || 20;
      const category = req.query.category as string | undefined;

      const filter: Record<string, unknown> = {
        moderationStatus: "approved",
      };

      if (category) {
        filter.category = category;
      }

      const safeLimit = Math.min(Math.max(limit, 1), 50);
      const skip = Math.max(page - 1, 0) * safeLimit;

      const [posts, total] = await Promise.all([
        PublicPostModel.find(filter)
          .sort({ publishedAt: -1 })
          .skip(skip)
          .limit(safeLimit)
          .lean()
          .exec(),
        PublicPostModel.countDocuments(filter).exec(),
      ]);

      res.json(
        successResponse({
          items: posts.map((post) => ({
            id: post._id.toString(),
            category: post.category,
            title: post.title,
            description: post.description,
            content: post.content,
            tags: post.tags ?? [],
            authorUsername: post.authorUsername,
            authorRole: post.authorRole,
            publishedAt: post.publishedAt?.toISOString?.(),
            createdAt: post.createdAt?.toISOString?.(),
          })),
          page,
          limit: safeLimit,
          total,
        }),
      );
    } catch (error) {
      next(error);
    }
  },

  async deletePost(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const authorOwnerId = resolveAuthorOwnerId(req);
      const authorIdentifiers = Array.from(
        new Set([authorOwnerId, req.auth?.sessionId].filter(Boolean)),
      );
      const post = await PublicPostModel.findOne({
        _id: req.params.id,
        $or: [
          { authorOwnerId },
          { authorSessionId: { $in: authorIdentifiers } },
        ],
      }).exec();

      if (!post) {
        throw Object.assign(new Error("Post not found"), { status: 404 });
      }

      await PublicPostModel.deleteOne({ _id: post._id }).exec();
      res.json(successResponse({ deleted: true }));
    } catch (error) {
      next(error);
    }
  },
};
