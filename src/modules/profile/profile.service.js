import * as userRepository from "../../repositories/user.repository.js";
import { AppError } from "../../utils/AppError.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { DEFAULT_AVATAR_URL } from "../../constants/avatar.js";

function shapeProfile(user) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    gender: user.gender,
    email: user.email,
    avatarUrl: user.avatarUrl || DEFAULT_AVATAR_URL,
    isEmailVerified: user.isEmailVerified,
    lastSeen: user.lastSeen,
  };
}

export async function getProfile(userId) {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
  }
  return shapeProfile(user);
}

export async function updateProfile(userId, { name, gender, avatarUrl }) {
  const fields = {};
  if (name !== undefined) fields.name = name;
  if (gender !== undefined) fields.gender = gender;
  if (avatarUrl !== undefined) fields.avatarUrl = avatarUrl;

  const user = await userRepository.updateProfile(userId, fields);
  if (!user) {
    throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
  }
  return shapeProfile(user);
}
