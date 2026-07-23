import { Router } from "express";
import { sendMessage, getConversation, editMessage, deleteMessage } from "./messages.controller.js";
import { authenticate } from "../../middleware/auth.js";

const router = Router();

router.use(authenticate);

router.post("/", sendMessage);
router.get("/:friendId", getConversation);
router.put("/:id", editMessage);
router.delete("/:id", deleteMessage);

export default router;
