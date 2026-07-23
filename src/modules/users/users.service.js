import * as userRepository from "../../repositories/user.repository.js";
import * as friendRequestRepository from "../../repositories/friendRequest.repository.js";
import { DEFAULT_AVATAR_URL } from "../../constants/avatar.js";

function shapeUser(user) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    avatarUrl: user.avatarUrl || DEFAULT_AVATAR_URL,
  };
}

export async function searchUsers(currentUserId, name) {
  const excludeIds = await friendRequestRepository.findConnectedUserIds(currentUserId);
  const users = await userRepository.searchByName(currentUserId, excludeIds, name);
  return users.map(shapeUser);
}
