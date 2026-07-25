import * as friendRequestRepository from "../../repositories/friendRequest.repository.js";
import * as userRepository from "../../repositories/user.repository.js";
import { AppError } from "../../utils/AppError.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { FRIEND_REQUEST_STATUS } from "../../constants/status.js";
import { resolveAvatarUrl } from "../../utils/avatarUrl.js";
import { isOnline } from "../../utils/presence.js";

async function shapeFriend(user) {
  return {
    id: user.id,
    name: user.name,
    avatarUrl: await resolveAvatarUrl(user.avatarUrl),
    isOnline: isOnline(user.lastSeen),
    lastSeen: user.lastSeen,
  };
}

async function shapeRequest(request) {
  return {
    id: request.id,
    createdAt: request.createdAt,
    user: {
      id: request.user.id,
      username: request.user.username,
      name: request.user.name,
      avatarUrl: await resolveAvatarUrl(request.user.avatarUrl),
    },
  };
}

async function getOwnedPendingRequest(requestId, userId, ownerField) {
  const request = await friendRequestRepository.findById(requestId);
  if (!request) {
    throw new AppError("Friend request not found", HTTP_STATUS.NOT_FOUND);
  }
  if (request[ownerField] !== userId) {
    throw new AppError("You are not authorized to act on this friend request", HTTP_STATUS.FORBIDDEN);
  }
  if (request.status !== FRIEND_REQUEST_STATUS.PENDING) {
    throw new AppError("Friend request is no longer pending", HTTP_STATUS.CONFLICT);
  }
  return request;
}

export async function sendRequest(senderId, receiverId) {
  if (senderId === receiverId) {
    throw new AppError("You cannot send a friend request to yourself", HTTP_STATUS.BAD_REQUEST);
  }

  const receiverUser = await userRepository.findById(receiverId);
  if (!receiverUser) {
    throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
  }

  const existing = await friendRequestRepository.findActiveBetween(senderId, receiverId);
  if (existing) {
    const message =
      existing.status === FRIEND_REQUEST_STATUS.ACCEPTED
        ? "You are already friends with this user"
        : "A friend request is already pending between you and this user";
    throw new AppError(message, HTTP_STATUS.CONFLICT);
  }

  return friendRequestRepository.createRequest({ senderId, receiverId });
}

export async function getFriends(userId) {
  const friendIds = await friendRequestRepository.findAcceptedFriendIds(userId);
  if (friendIds.length === 0) return [];

  const friends = await userRepository.findByIds(friendIds);
  return Promise.all(friends.map(shapeFriend));
}

export async function getRequests(userId) {
  const [incoming, outgoing] = await Promise.all([
    friendRequestRepository.findIncomingPending(userId),
    friendRequestRepository.findOutgoingPending(userId),
  ]);

  const [shapedIncoming, shapedOutgoing] = await Promise.all([
    Promise.all(incoming.map(shapeRequest)),
    Promise.all(outgoing.map(shapeRequest)),
  ]);

  return { incoming: shapedIncoming, outgoing: shapedOutgoing };
}

export async function acceptRequest(userId, requestId) {
  await getOwnedPendingRequest(requestId, userId, "receiverId");
  return friendRequestRepository.updateStatus(requestId, FRIEND_REQUEST_STATUS.ACCEPTED);
}

export async function rejectRequest(userId, requestId) {
  await getOwnedPendingRequest(requestId, userId, "receiverId");
  return friendRequestRepository.updateStatus(requestId, FRIEND_REQUEST_STATUS.REJECTED);
}

export async function cancelRequest(userId, requestId) {
  await getOwnedPendingRequest(requestId, userId, "senderId");
  return friendRequestRepository.updateStatus(requestId, FRIEND_REQUEST_STATUS.CANCELLED);
}
