import * as usersService from "./users.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { success } from "../../utils/response.js";
import { AppError } from "../../utils/AppError.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { isNonEmptyString } from "../../utils/validators.js";

export const searchUsers = asyncHandler(async (req, res) => {
  const { name } = req.query;

  if (!isNonEmptyString(name)) {
    throw new AppError("name is required", HTTP_STATUS.BAD_REQUEST);
  }

  const users = await usersService.searchUsers(req.user.id, name.trim());
  success(res, users, "Users fetched successfully");
});

export const heartbeat = asyncHandler(async (req, res) => {
  const result = await usersService.heartbeat(req.user.id);
  success(res, result, "Heartbeat recorded");
});
