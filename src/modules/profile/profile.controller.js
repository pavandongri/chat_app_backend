import * as profileService from "./profile.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { success } from "../../utils/response.js";
import { AppError } from "../../utils/AppError.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { isNonEmptyString } from "../../utils/validators.js";

export const getProfile = asyncHandler(async (req, res) => {
  const profile = await profileService.getProfile(req.user.id);
  success(res, profile, "Profile fetched successfully");
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, gender, avatarUrl } = req.body;

  if (name === undefined && gender === undefined && avatarUrl === undefined) {
    throw new AppError("At least one of name, gender, avatarUrl is required", HTTP_STATUS.BAD_REQUEST);
  }
  if (name !== undefined && !isNonEmptyString(name)) {
    throw new AppError("name must be a non-empty string", HTTP_STATUS.BAD_REQUEST);
  }
  if (gender !== undefined && !isNonEmptyString(gender)) {
    throw new AppError("gender must be a non-empty string", HTTP_STATUS.BAD_REQUEST);
  }
  if (avatarUrl !== undefined && !isNonEmptyString(avatarUrl)) {
    throw new AppError("avatarUrl must be a non-empty string", HTTP_STATUS.BAD_REQUEST);
  }

  const profile = await profileService.updateProfile(req.user.id, {
    name: name?.trim(),
    gender: gender?.trim(),
    avatarUrl: avatarUrl?.trim(),
  });

  success(res, profile, "Profile updated successfully");
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError("avatar file is required", HTTP_STATUS.BAD_REQUEST);
  }

  const profile = await profileService.uploadAvatar(req.user.id, req.file);

  success(res, profile, "Avatar updated successfully");
});
