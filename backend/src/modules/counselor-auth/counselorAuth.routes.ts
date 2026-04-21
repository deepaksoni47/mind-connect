import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { counselorAuthController } from "./counselorAuth.controller";
import { counselorAuthMiddleware } from "./counselorAuth.middleware";
import { validate } from "../../middlewares/validate";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

/**
 * POST /counselor/auth/login
 * Counselor-only login with credential and license verification.
 */
router.post(
  "/login",
  loginLimiter,
  validate(loginSchema),
  counselorAuthController.login,
);

/**
 * GET /counselor/auth/me
 * Returns counselor auth state.
 */
router.get("/me", counselorAuthMiddleware, counselorAuthController.getMe);

export default router;
