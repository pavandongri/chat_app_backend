import { Router } from "express";
import {
  getFriends,
  sendRequest,
  getRequests,
  acceptRequest,
  rejectRequest,
  cancelRequest,
} from "./friends.controller.js";
import { authenticate } from "../../middleware/auth.js";

const router = Router();

router.use(authenticate);

router.get("/", getFriends);
router.post("/request", sendRequest);
router.get("/requests", getRequests);
router.post("/accept", acceptRequest);
router.post("/reject", rejectRequest);
router.delete("/cancel", cancelRequest);

export default router;
