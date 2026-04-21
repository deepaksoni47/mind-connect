import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { peerAuthController } from "./peerAuth.controller";
import { peerAuthMiddleware } from "./peerAuth.middleware";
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
 * POST /peer/auth/login
 * Peer-only login with training verification.
 */
router.post(
  "/login",
  loginLimiter,
  validate(loginSchema),
  peerAuthController.login,
);

/**
 * GET /peer/auth/me
 * Returns peer auth state.
 */
router.get("/me", peerAuthMiddleware, peerAuthController.getMe);

export default router;
