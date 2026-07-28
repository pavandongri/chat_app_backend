import { URL } from "node:url";
import { WebSocketServer } from "ws";
import { verifyAccessToken } from "../utils/jwt.js";
import * as userRepository from "../repositories/user.repository.js";
import * as friendRequestRepository from "../repositories/friendRequest.repository.js";
import { addConnection, removeConnection } from "./connectionRegistry.js";
import { sendToUser, broadcastPresence } from "./broadcast.js";
import { logger } from "../utils/logger.js";

const WS_PATH = "/ws";
const UNAUTHORIZED_CLOSE_CODE = 1008;
// A killed/backgrounded client's TCP socket often never sends a close frame
// (the OS silently drops it), so `isConnected()` would otherwise stay true
// forever and permanently suppress push notifications for that user. Ping
// every open socket on this interval and terminate any that didn't pong
// since the last sweep — `terminate()` fires the normal "close" handler
// below, which is what actually clears the registry.
const HEARTBEAT_INTERVAL_MS = 30_000;

function extractToken(requestUrl) {
  const url = new URL(requestUrl, "http://localhost");
  return url.searchParams.get("token");
}

async function handleIncoming(senderId, raw) {
  let message;
  try {
    message = JSON.parse(raw.toString());
  } catch {
    return;
  }

  if (message?.type !== "typing:start" && message?.type !== "typing:stop") return;

  const to = message.to;
  if (typeof to !== "string" || !to) return;

  const areFriends = await friendRequestRepository.areFriends(senderId, to);
  if (!areFriends) return;

  sendToUser(to, {
    type: "typing",
    data: { from: senderId, isTyping: message.type === "typing:start" },
  });
}

export function attachSocketServer(server) {
  const wss = new WebSocketServer({ server, path: WS_PATH });

  wss.on("connection", async (ws, req) => {
    let user;
    try {
      user = verifyAccessToken(extractToken(req.url));
    } catch {
      ws.close(UNAUTHORIZED_CLOSE_CODE, "Unauthorized");
      return;
    }

    const userId = user.id;
    ws.userId = userId;
    ws.isAlive = true;
    addConnection(userId, ws);
    logger.info(`WebSocket connected: userId=${userId}, totalSockets=${wss.clients.size}`);

    const connected = await userRepository.updateLastSeen(userId);
    await broadcastPresence(userId, true, connected?.lastSeen ?? null);

    ws.on("pong", () => {
      ws.isAlive = true;
    });

    ws.on("message", (raw) => {
      handleIncoming(userId, raw).catch(() => {
        // Malformed/unexpected frames are dropped, never crash the socket.
      });
    });

    ws.on("close", async (code) => {
      logger.info(`WebSocket closed: userId=${userId}, code=${code}`);
      const wasLastConnection = removeConnection(userId, ws);
      if (!wasLastConnection) return;

      const disconnected = await userRepository.updateLastSeen(userId);
      await broadcastPresence(userId, false, disconnected?.lastSeen ?? null);
    });
  });

  const heartbeat = setInterval(() => {
    logger.info(`Heartbeat sweep: ${wss.clients.size} open socket(s)`);
    for (const ws of wss.clients) {
      if (!ws.isAlive) {
        logger.warn(`Terminating stale socket for userId=${ws.userId}`);
        ws.terminate();
        continue;
      }
      ws.isAlive = false;
      ws.ping();
    }
  }, HEARTBEAT_INTERVAL_MS);

  wss.on("close", () => clearInterval(heartbeat));

  return wss;
}
