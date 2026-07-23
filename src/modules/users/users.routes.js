import { Router } from "express";
import { searchUsers, heartbeat } from "./users.controller.js";
import { authenticate } from "../../middleware/auth.js";

const router = Router();

router.get("/search", authenticate, searchUsers);
router.post("/heartbeat", authenticate, heartbeat);

export default router;
