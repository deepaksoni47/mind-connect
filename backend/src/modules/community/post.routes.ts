import { Router } from "express";
import { z } from "zod";
import { postController } from "./post.controller";
import { authenticate } from "../../middlewares";
import { validate } from "../../middlewares/validate";
import { COMMUNITY_CATEGORIES } from "./post.model";

const router = Router();

const createSchema = z.object({
  category: z.enum(COMMUNITY_CATEGORIES),
  title: z.string().trim().min(3).max(120).optional(),
  description: z.string().trim().min(10).max(300).optional(),
  content: z.string().min(20).max(4000),
  tags: z
    .array(z.string().trim().min(1).max(24))
    .max(10)
    .optional()
    .default([]),
});

/**
 * POST /community/posts
 * Submit a new public post (pending moderation).
 */
router.post(
  "/posts",
  authenticate,
  validate(createSchema),
  postController.createPost,
);

/**
 * GET /community/posts
 * Fetch approved public posts with optional category filtering.
 */
router.get("/posts", postController.listPosts);

/**
 * DELETE /community/posts/:id
 * Delete a post authored by the current session.
 */
router.delete("/posts/:id", authenticate, postController.deletePost);

export default router;
