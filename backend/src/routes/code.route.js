import express from "express";
import { protectRoute } from "../middlewares/protectRoute.middleware.js";
import { runCode } from "../controllers/code.controller.js";

const router = express.Router();

router.post("/run", protectRoute, runCode);

export default router;
