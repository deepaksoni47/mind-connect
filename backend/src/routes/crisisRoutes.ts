import { Router } from "express";
import { crisisController } from "../controllers";

const router = Router();

/**
 * GET /crisis/resources?region=US
 * Return crisis hotlines for the given region.
 */
router.get("/resources", crisisController.getResources);

export default router;
