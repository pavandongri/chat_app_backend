import * as friendsService from "./friends.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { success } from "../../utils/response.js";
import { AppError } from "../../utils/AppError.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { isNonEmptyString } from "../../utils/validators.js";

function requireRequestId(body) {
  const { requestId } = body;
  if (!isNonEmptyString(requestId)) {
    throw new AppError("requestId is required", HTTP_STATUS.BAD_REQUEST);
  }
  return requestId;
}

export const getFriends = asyncHandler(async (req, res) => {
  const friends = await friendsService.getFriends(req.user.id);
  success(res, friends, "Friends fetched successfully");
});

export const getFriend = asyncHandler(async (req, res) => {
  const friend = await friendsService.getFriendById(req.user.id, req.params.id);
  success(res, friend, "Friend fetched successfully");
});

export const sendRequest = asyncHandler(async (req, res) => {
  const { receiverId } = req.body;
  if (!isNonEmptyString(receiverId)) {
    throw new AppError("receiverId is required", HTTP_STATUS.BAD_REQUEST);
  }

  const request = await friendsService.sendRequest(req.user.id, receiverId);
  success(res, request, "Friend request sent successfully", HTTP_STATUS.CREATED);
});

export const getRequests = asyncHandler(async (req, res) => {
  const requests = await friendsService.getRequests(req.user.id);
  success(res, requests, "Friend requests fetched successfully");
});

export const acceptRequest = asyncHandler(async (req, res) => {
  const requestId = requireRequestId(req.body);
  const request = await friendsService.acceptRequest(req.user.id, requestId);
  success(res, request, "Friend request accepted");
});

export const rejectRequest = asyncHandler(async (req, res) => {
  const requestId = requireRequestId(req.body);
  const request = await friendsService.rejectRequest(req.user.id, requestId);
  success(res, request, "Friend request rejected");
});

export const cancelRequest = asyncHandler(async (req, res) => {
  const requestId = requireRequestId(req.body);
  const request = await friendsService.cancelRequest(req.user.id, requestId);
  success(res, request, "Friend request cancelled");
});
