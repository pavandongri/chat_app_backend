import * as messagesService from "./messages.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { success } from "../../utils/response.js";
import { AppError } from "../../utils/AppError.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { isNonEmptyString } from "../../utils/validators.js";

export const sendMessage = asyncHandler(async (req, res) => {
  const { receiverId, message } = req.body;

  if (!isNonEmptyString(receiverId)) {
    throw new AppError("receiverId is required", HTTP_STATUS.BAD_REQUEST);
  }
  if (!isNonEmptyString(message)) {
    throw new AppError("message is required", HTTP_STATUS.BAD_REQUEST);
  }

  const created = await messagesService.sendMessage(req.user.id, receiverId, message.trim());
  success(res, created, "Message sent successfully", HTTP_STATUS.CREATED);
});

export const getConversations = asyncHandler(async (req, res) => {
  const conversations = await messagesService.getConversations(req.user.id);
  success(res, conversations, "Conversations fetched successfully");
});

export const getConversation = asyncHandler(async (req, res) => {
  const { friendId } = req.params;
  const page = req.query.page ? Number(req.query.page) : 1;
  const limit = req.query.limit ? Number(req.query.limit) : 50;

  if (!Number.isInteger(page) || page < 1) {
    throw new AppError("page must be a positive integer", HTTP_STATUS.BAD_REQUEST);
  }
  if (!Number.isInteger(limit) || limit < 1) {
    throw new AppError("limit must be a positive integer", HTTP_STATUS.BAD_REQUEST);
  }

  const conversation = await messagesService.getConversation(req.user.id, friendId, { page, limit });
  success(res, conversation, "Messages fetched successfully");
});

export const editMessage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { message } = req.body;

  if (!isNonEmptyString(message)) {
    throw new AppError("message is required", HTTP_STATUS.BAD_REQUEST);
  }

  const updated = await messagesService.editMessage(req.user.id, id, message.trim());
  success(res, updated, "Message updated successfully");
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await messagesService.deleteMessage(req.user.id, id);
  success(res, null, "Message deleted successfully");
});
