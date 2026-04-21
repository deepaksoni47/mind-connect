import { Router } from "express";
import { z } from "zod";
import { supportController } from "./support.controller";
import { authenticate, authorizeRoles } from "../../middlewares";
import { validate } from "../../middlewares/validate";

const router = Router();

const assignSchema = z.object({
  chatId: z.string().min(1),
});

const counselorAssignSchema = assignSchema.extend({
  specialization: z.string().min(1).optional(),
});

const peerApplicationSchema = z.object({
  // Identity
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  phoneNumber: z.string().min(8).max(20),
  age: z.number().min(13).max(120).optional(),
  gender: z.string().optional(),
  country: z.string().optional(),
  timezone: z.string().optional(),

  // Intent
  motivation: z.string().min(50).max(3000),
  supportExperience: z.string().min(20).max(3000),
  listenerQualities: z.string().min(20).max(3000),
  hopelessnessResponse: z.string().min(20).max(3000),

  // Experience
  personalHistory: z.string().max(3000).optional(),
  therapyHistory: z.string().max(3000).optional(),
  volunteerExperience: z.string().max(3000).optional(),
  formalTraining: z.string().max(3000).optional(),
  languages: z.array(z.string()).default([]),

  // Availability
  availableDays: z.array(z.string()).min(1),
  availableTimeSlots: z.array(z.string()).min(1),
  preferredMode: z.enum(["chat", "voice", "text", "any"]),
  preferredTopics: z.array(z.string()).default([]),

  // Safety & Quiz
  safetyAgreements: z.record(z.boolean()),
  crisisQuizResponse: z.string().min(1),
});

const reviewSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  reviewNotes: z.string().max(2000).optional(),
  riskScore: z.number().min(0).max(10).optional(),
  trustLevel: z.number().min(0).max(10).optional(),
});

// Internal use only.
router.post(
  "/assign/peer",
  authenticate,
  authorizeRoles(["admin"]),
  validate(assignSchema),
  supportController.assignPeer,
);

router.post(
  "/assign/counselor",
  authenticate,
  authorizeRoles(["admin"]),
  validate(counselorAssignSchema),
  supportController.assignCounselor,
);

router.post(
  "/release",
  authenticate,
  authorizeRoles(["admin"]),
  validate(assignSchema),
  supportController.releaseAssignments,
);

// Peer Applications
router.post(
  "/peer-applications",
  authenticate,
  authorizeRoles(["user"]),
  validate(peerApplicationSchema),
  supportController.applyForPeer,
);

router.get(
  "/peer-applications",
  authenticate,
  authorizeRoles(["admin", "counselor"]),
  supportController.getPeerApplications,
);

router.post(
  "/peer-applications/:id/review",
  authenticate,
  authorizeRoles(["admin", "counselor"]),
  validate(reviewSchema),
  supportController.reviewPeerApplication,
);

export default router;
