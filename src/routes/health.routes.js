import { Router } from "express";
import { success } from "../utils/response.js";

const router = Router();

router.get("/", (req, res) => {
  success(res, null, "Server Running");
});

export default router;
