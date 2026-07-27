/**
 * In-memory registry of open WebSocket connections per user. A user can
 * have more than one open socket (multiple devices/tabs), so each entry is
 * a Set rather than a single connection.
 */
const connectionsByUserId = new Map();

export function addConnection(userId, ws) {
  const sockets = connectionsByUserId.get(userId) ?? new Set();
  sockets.add(ws);
  connectionsByUserId.set(userId, sockets);
}

/** Returns true if this was the user's last open connection. */
export function removeConnection(userId, ws) {
  const sockets = connectionsByUserId.get(userId);
  if (!sockets) return true;

  sockets.delete(ws);
  if (sockets.size === 0) {
    connectionsByUserId.delete(userId);
    return true;
  }
  return false;
}

export function getConnections(userId) {
  return connectionsByUserId.get(userId) ?? new Set();
}

export function isConnected(userId) {
  return connectionsByUserId.has(userId);
}
