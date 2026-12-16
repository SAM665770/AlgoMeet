import express from "express";
import { protectRoute } from "../middlewares/protectRoute.middleware.js";
import { getProgress, runCode, submitCode } from "../controllers/code.controller.js";

const router = express.Router();

router.post("/run", protectRoute, runCode);
router.post("/submit", protectRoute, submitCode);
router.get("/progress", protectRoute, getProgress);

export default router;
