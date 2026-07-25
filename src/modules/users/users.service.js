import * as userRepository from "../../repositories/user.repository.js";
import * as friendRequestRepository from "../../repositories/friendRequest.repository.js";
import { resolveAvatarUrl } from "../../utils/avatarUrl.js";
import { isOnline } from "../../utils/presence.js";

async function shapeUser(user) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    avatarUrl: await resolveAvatarUrl(user.avatarUrl),
  };
}

export async function searchUsers(currentUserId, name) {
  const excludeIds = await friendRequestRepository.findConnectedUserIds(currentUserId);
  const users = await userRepository.searchByName(currentUserId, excludeIds, name);
  return Promise.all(users.map(shapeUser));
}

export async function heartbeat(userId) {
  const user = await userRepository.updateLastSeen(userId);
  return { lastSeen: user.lastSeen, isOnline: isOnline(user.lastSeen) };
}
