import { Router } from "express";
import healthRoutes from "./health.routes.js";
import authRoutes from "../modules/auth/auth.routes.js";
import profileRoutes from "../modules/profile/profile.routes.js";
import usersRoutes from "../modules/users/users.routes.js";
import friendsRoutes from "../modules/friends/friends.routes.js";
import messagesRoutes from "../modules/messages/messages.routes.js";
import devicesRoutes from "../modules/devices/devices.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/api/auth", authRoutes);
router.use("/api/profile", profileRoutes);
router.use("/api/users", usersRoutes);
router.use("/api/friends", friendsRoutes);
router.use("/api/messages", messagesRoutes);
router.use("/api/devices", devicesRoutes);

export default router;
