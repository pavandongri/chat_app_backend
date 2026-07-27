import { URL } from "node:url";
import { WebSocketServer } from "ws";
import { verifyAccessToken } from "../utils/jwt.js";
import * as userRepository from "../repositories/user.repository.js";
import * as friendRequestRepository from "../repositories/friendRequest.repository.js";
import { addConnection, removeConnection } from "./connectionRegistry.js";
import { sendToUser, broadcastPresence } from "./broadcast.js";

const WS_PATH = "/ws";
const UNAUTHORIZED_CLOSE_CODE = 1008;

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
    addConnection(userId, ws);

    const connected = await userRepository.updateLastSeen(userId);
    await broadcastPresence(userId, true, connected?.lastSeen ?? null);

    ws.on("message", (raw) => {
      handleIncoming(userId, raw).catch(() => {
        // Malformed/unexpected frames are dropped, never crash the socket.
      });
    });

    ws.on("close", async () => {
      const wasLastConnection = removeConnection(userId, ws);
      if (!wasLastConnection) return;

      const disconnected = await userRepository.updateLastSeen(userId);
      await broadcastPresence(userId, false, disconnected?.lastSeen ?? null);
    });
  });

  return wss;
}
