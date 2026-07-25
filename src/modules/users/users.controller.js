import * as usersService from "./users.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { success } from "../../utils/response.js";

// `name` is optional — an empty/absent value returns default suggestions
// (any non-friend user) instead of filtering by name.
export const searchUsers = asyncHandler(async (req, res) => {
  const { name } = req.query;
  const trimmedName = typeof name === "string" ? name.trim() : "";

  const users = await usersService.searchUsers(req.user.id, trimmedName);
  success(res, users, "Users fetched successfully");
});

export const heartbeat = asyncHandler(async (req, res) => {
  const result = await usersService.heartbeat(req.user.id);
  success(res, result, "Heartbeat recorded");
});
