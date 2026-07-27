import { WebSocket } from "ws";
import { getConnections } from "./connectionRegistry.js";
import * as friendRequestRepository from "../repositories/friendRequest.repository.js";

/**
 * Best-effort push to every open socket for `userId`. Silently a no-op if
 * the user has no open connection — callers never treat "offline" as a
 * failure, and this must never throw back into the REST request that
 * triggered it.
 */
export function sendToUser(userId, event) {
  const payload = JSON.stringify(event);
  for (const ws of getConnections(userId)) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
    }
  }
}

export async function broadcastPresence(userId, isOnline, lastSeen) {
  const friendIds = await friendRequestRepository.findAcceptedFriendIds(userId);
  const event = { type: "presence:update", data: { userId, isOnline, lastSeen } };
  for (const friendId of friendIds) {
    sendToUser(friendId, event);
  }
}
