import { Router } from "express";
import { registerDevice, unregisterDevice } from "./devices.controller.js";
import { authenticate } from "../../middleware/auth.js";

const router = Router();

router.use(authenticate);

router.post("/register", registerDevice);
router.delete("/register", unregisterDevice);

export default router;
