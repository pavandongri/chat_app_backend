import { Router } from "express";
import {
  getFriends,
  getFriend,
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
// Must stay after the static routes above ("/requests" etc.) — Express
// matches in registration order, so this param route would otherwise
// swallow them.
router.get("/:id", getFriend);

export default router;
