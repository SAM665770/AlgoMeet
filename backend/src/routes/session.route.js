import express from "express";
import { protectRoute } from "../middlewares/protectRoute.middleware.js";
import {
  createSession,
  endSession,
  getActiveSessions,
  getMyRecentSessions,
  getSessionById,
  joinSession,
} from "../controllers/session.controller.js";

const router = express.Router();

router.post("/", protectRoute, createSession);
// ? reads are GET; they must come before "/:id", or Express would treat
// ? "active" as an id
router.get("/active", protectRoute, getActiveSessions);
router.get("/my-recent", protectRoute, getMyRecentSessions);

router.get("/:id", protectRoute, getSessionById);
router.post("/:id/join", protectRoute, joinSession);
router.post("/:id/end", protectRoute, endSession);

export default router;
