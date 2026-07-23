import rateLimit from "express-rate-limit";
import { fail } from "../utils/response.js";
import { HTTP_STATUS } from "../constants/httpStatus.js";

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    fail(res, "Too many requests. Please try again later.", HTTP_STATUS.TOO_MANY_REQUESTS);
  },
});
