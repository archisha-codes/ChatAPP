import express from "express";
import { createCall, updateCall, getCallHistory } from "../controllers/call.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/create", protectRoute, createCall);
router.put("/update", protectRoute, updateCall);
router.get("/history", protectRoute, getCallHistory);

export default router;
