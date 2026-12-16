import express from "express";
import { protectRoute } from "../middlewares/protectRoute.middleware.js";
import {
  addFocusEvent,
  createSession,
  endSession,
  generateScorecard,
  getActiveSessions,
  getMyRecentSessions,
  getRecordings,
  getReplay,
  getSessionById,
  joinSession,
  saveScorecard,
  saveSnapshots,
  updateNotes,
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

// ? interview report: notes and scorecard are host-only (checked in the controller)
router.patch("/:id/notes", protectRoute, updateNotes);
router.post("/:id/snapshots", protectRoute, saveSnapshots);
router.post("/:id/focus-events", protectRoute, addFocusEvent);
router.get("/:id/replay", protectRoute, getReplay);
router.get("/:id/recordings", protectRoute, getRecordings);
router.post("/:id/scorecard/generate", protectRoute, generateScorecard);
router.put("/:id/scorecard", protectRoute, saveScorecard);

export default router;
