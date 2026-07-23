import { Router } from "express";
import {
  signup,
  verifyEmail,
  resendOtp,
  login,
  logout,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
} from "./auth.controller.js";
import { authenticate } from "../../middleware/auth.js";
import { authRateLimiter } from "../../middleware/rateLimiter.js";

const router = Router();

router.use(authRateLimiter);

router.post("/signup", signup);
router.post("/verify-email", verifyEmail);
router.post("/resend-otp", resendOtp);
router.post("/login", login);
router.post("/logout", authenticate, logout);
router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-otp", verifyResetOtp);
router.post("/reset-password", resetPassword);

export default router;
