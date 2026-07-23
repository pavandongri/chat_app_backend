import jwt from "jsonwebtoken";
import { config } from "../config/index.js";

export function signAccessToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, username: user.username },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
}
