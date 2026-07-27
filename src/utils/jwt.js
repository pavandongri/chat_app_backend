import jwt from "jsonwebtoken";
import { config } from "../config/index.js";

export function signAccessToken(user) {
  return jwt.sign({ sub: user.id, email: user.email, username: user.username }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
}

/**
 * Shared by the REST auth middleware and the WebSocket handshake so both
 * transports authenticate identically. Throws (via jwt.verify) on an
 * invalid/expired token — callers decide how to surface that.
 */
export function verifyAccessToken(token) {
  const payload = jwt.verify(token, config.jwt.secret);
  return { id: payload.sub, email: payload.email, username: payload.username };
}
