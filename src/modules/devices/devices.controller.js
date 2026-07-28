import * as devicesService from "./devices.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { success } from "../../utils/response.js";
import { AppError } from "../../utils/AppError.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { isNonEmptyString } from "../../utils/validators.js";

const VALID_PLATFORMS = ["android", "ios"];

function requireToken(body) {
  const { token } = body;
  if (!isNonEmptyString(token)) {
    throw new AppError("token is required", HTTP_STATUS.BAD_REQUEST);
  }
  return token;
}

export const registerDevice = asyncHandler(async (req, res) => {
  const token = requireToken(req.body);
  const { platform } = req.body;
  if (!VALID_PLATFORMS.includes(platform)) {
    throw new AppError("platform must be one of: android, ios", HTTP_STATUS.BAD_REQUEST);
  }

  await devicesService.registerDevice(req.user.id, token, platform);
  success(res, null, "Device registered successfully");
});

export const unregisterDevice = asyncHandler(async (req, res) => {
  const token = requireToken(req.body);
  await devicesService.unregisterDevice(token);
  success(res, null, "Device unregistered successfully");
});
