import { ONLINE_THRESHOLD_SECONDS } from "../constants/presence.js";

export function isOnline(lastSeen) {
  if (!lastSeen) return false;
  return (Date.now() - lastSeen.getTime()) / 1000 <= ONLINE_THRESHOLD_SECONDS;
}
