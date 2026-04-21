import { Router } from "express";
import { peerController } from "../controllers";
import { anonymousAuth, validate } from "../middlewares";
import { PeerMatchRequestSchema, PeerMessageRequestSchema } from "../types";

const router = Router();

/**
 * POST /chat/peer/match
 * Request a peer match.
 */
router.post(
  "/peer/match",
  anonymousAuth,
  validate(PeerMatchRequestSchema),
  peerController.requestMatch,
);

/**
 * POST /chat/peer/message
 * Send a message within an established peer room.
 */
router.post(
  "/peer/message",
  anonymousAuth,
  validate(PeerMessageRequestSchema),
  peerController.sendMessage,
);

export default router;
