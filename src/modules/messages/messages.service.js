import * as messageRepository from "../../repositories/message.repository.js";
import * as friendRequestRepository from "../../repositories/friendRequest.repository.js";
import * as userRepository from "../../repositories/user.repository.js";
import { sendToUser } from "../../realtime/broadcast.js";
import { isConnected } from "../../realtime/connectionRegistry.js";
import { sendPushToUser } from "../../realtime/push.js";
import { AppError } from "../../utils/AppError.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { logger } from "../../utils/logger.js";

export async function sendMessage(senderId, receiverId, message) {
  const areFriends = await friendRequestRepository.areFriends(senderId, receiverId);
  if (!areFriends) {
    throw new AppError("You can only message your friends", HTTP_STATUS.FORBIDDEN);
  }

  logger.info(`Sending message: senderId=${senderId}, receiverId=${receiverId}`);
  const created = await messageRepository.createMessage({ senderId, receiverId, message });
  sendToUser(receiverId, { type: "message:new", data: created });
  logger.info(`Message sent: messageId=${created.id}`);

  // Only push if the receiver has no open socket — an open socket already
  // delivered `message:new` live, so a push here would just double the
  // notification (the client shows its own local notification off that
  // socket event when the conversation isn't open).
  if (!isConnected(receiverId)) {
    notifyNewMessageByPush(created, senderId).catch((err) => {
      logger.error(`Push notification failed: ${err.message}`);
    });
  }

  return created;
}

async function notifyNewMessageByPush(message, senderId) {
  const sender = await userRepository.findById(senderId);
  await sendPushToUser(message.receiverId, {
    title: sender?.name ?? "New message",
    body: message.message,
    data: { type: "message:new", senderId },
  });
}

export async function getConversation(userId, friendId, { page, limit }) {
  const areFriends = await friendRequestRepository.areFriends(userId, friendId);
  if (!areFriends) {
    throw new AppError("You can only view conversations with your friends", HTTP_STATUS.FORBIDDEN);
  }

  const didMarkSeen = await messageRepository.markSeen(userId, friendId);
  if (didMarkSeen) {
    sendToUser(friendId, { type: "message:seen", data: { seenBy: userId } });
  }

  const offset = (page - 1) * limit;
  const [items, total] = await Promise.all([
    messageRepository.findConversation(userId, friendId, { limit, offset }),
    messageRepository.countConversation(userId, friendId),
  ]);

  return { items, page, limit, total };
}

export async function getConversations(userId) {
  return messageRepository.findConversationsForUser(userId);
}

export async function editMessage(userId, messageId, newMessage) {
  const message = await messageRepository.findById(messageId);
  if (!message) {
    throw new AppError("Message not found", HTTP_STATUS.NOT_FOUND);
  }
  if (message.senderId !== userId) {
    throw new AppError("You can only edit your own messages", HTTP_STATUS.FORBIDDEN);
  }

  const updated = await messageRepository.updateMessage(messageId, newMessage);
  sendToUser(message.receiverId, { type: "message:edited", data: updated });
  logger.info(`Message edited: messageId=${messageId}`);
  return updated;
}

export async function deleteMessage(userId, messageId) {
  const message = await messageRepository.findById(messageId);
  if (!message) {
    throw new AppError("Message not found", HTTP_STATUS.NOT_FOUND);
  }
  if (message.senderId !== userId) {
    throw new AppError("You can only delete your own messages", HTTP_STATUS.FORBIDDEN);
  }

  await messageRepository.deleteMessage(messageId);
  sendToUser(message.receiverId, {
    type: "message:deleted",
    data: { id: message.id, senderId: message.senderId, receiverId: message.receiverId },
  });
  logger.info(`Message deleted: messageId=${messageId}`);
}
