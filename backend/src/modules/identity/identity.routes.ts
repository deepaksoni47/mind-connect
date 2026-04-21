import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { identityController } from "./identity.controller";
import { authenticate } from "./auth.middleware";
import { validate } from "../../middlewares/validate";

const router = Router();

const sessionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

const loginSchema = z.object({
  username: z.string().min(3).max(30),
  password: z.string().min(8).max(128),
});

const signupSchema = z.object({
  username: z.string().min(3).max(30),
  password: z.string().min(8).max(128),
});

/**
 * POST /auth/anonymous
 * Creates a new anonymous session. No credentials required.
 */
router.post(
  "/anonymous",
  sessionLimiter,
  identityController.createAnonymousSession,
);

/**
 * GET /auth/anonymous
 * Compatibility endpoint for clients using GET.
 */
router.get(
  "/anonymous",
  sessionLimiter,
  identityController.createAnonymousSession,
);

/**
 * POST /auth/signup
 * Signup for users (seekers)
 */
router.post(
  "/signup",
  sessionLimiter,
  validate(signupSchema),
  identityController.signUp,
);

/**
 * POST /auth/login
 * Username + password login for all roles.
 */
router.post(
  "/login",
  sessionLimiter,
  validate(loginSchema),
  identityController.login,
);

/**
 * POST /auth/logout
 * Invalidates the current session.
 */
router.post("/logout", identityController.logout);

/**
 * GET /auth/me
 * Returns current role and session validity.
 */
router.get("/me", authenticate, identityController.getMe);

export default router;
