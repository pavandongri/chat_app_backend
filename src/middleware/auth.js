import jwt from "jsonwebtoken";
import { config } from "../config/index.js";
import { AppError } from "../utils/AppError.js";
import { HTTP_STATUS } from "../constants/httpStatus.js";

export function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw new AppError("Missing or invalid authorization header", HTTP_STATUS.UNAUTHORIZED);
  }

  const token = header.slice("Bearer ".length);

  try {
    const payload = jwt.verify(token, config.jwt.secret);
    req.user = { id: payload.sub, email: payload.email, username: payload.username };
    next();
  } catch {
    throw new AppError("Invalid or expired token", HTTP_STATUS.UNAUTHORIZED);
  }
}
