import { Router } from "express";
import { searchUsers } from "./users.controller.js";
import { authenticate } from "../../middleware/auth.js";

const router = Router();

router.get("/search", authenticate, searchUsers);

export default router;
