import { Router } from "express";
import { getProfile, updateProfile, uploadAvatar } from "./profile.controller.js";
import { authenticate } from "../../middleware/auth.js";
import { uploadAvatarImage } from "../../middleware/upload.js";

const router = Router();

router.get("/", authenticate, getProfile);
router.put("/", authenticate, updateProfile);
router.post("/avatar", authenticate, uploadAvatarImage, uploadAvatar);

export default router;
