import * as userRepository from "../../repositories/user.repository.js";
import * as friendRequestRepository from "../../repositories/friendRequest.repository.js";
import { resolveAvatarUrl } from "../../utils/avatarUrl.js";
import { isOnline } from "../../utils/presence.js";

async function shapeUser(user, sentRequestIdsByUserId) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    avatarUrl: await resolveAvatarUrl(user.avatarUrl),
    friendRequestId: sentRequestIdsByUserId.get(user.id) ?? null,
  };
}

export async function searchUsers(currentUserId, name) {
  const [excludeIds, outgoingPending] = await Promise.all([
    friendRequestRepository.findAcceptedFriendIds(currentUserId),
    friendRequestRepository.findOutgoingPending(currentUserId),
  ]);
  const sentRequestIdsByUserId = new Map(
    outgoingPending.map((request) => [request.user.id, request.id]),
  );

  const users = await userRepository.searchByName(currentUserId, excludeIds, name);
  return Promise.all(users.map((user) => shapeUser(user, sentRequestIdsByUserId)));
}

export async function heartbeat(userId) {
  const user = await userRepository.updateLastSeen(userId);
  return { lastSeen: user.lastSeen, isOnline: isOnline(user.lastSeen) };
}
