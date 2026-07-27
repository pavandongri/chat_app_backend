import { randomUUID } from "node:crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import * as userRepository from "../../repositories/user.repository.js";
import { AppError } from "../../utils/AppError.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { resolveAvatarUrl } from "../../utils/avatarUrl.js";
import { s3Client } from "../../config/s3.js";
import { config } from "../../config/index.js";
import { logger } from "../../utils/logger.js";

const MAX_AVATAR_SIZE = 2 * 1024 * 1024; // 2 MB

async function shapeProfile(user) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    gender: user.gender,
    email: user.email,
    avatarUrl: await resolveAvatarUrl(user.avatarUrl),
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
  logger.info(`Profile updated: userId=${userId}`);
  return shapeProfile(user);
}


export async function uploadAvatar(userId, file) {
  if (!config.s3.bucket || !config.s3.region || !config.s3.accessKeyId || !config.s3.secretAccessKey) {
    throw new AppError(
      "Avatar upload is not configured",
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    );
  }

  const { buffer, mimetype } = file;

  if (buffer.length > MAX_AVATAR_SIZE) {
    throw new AppError(
      "Avatar image must be smaller than 2 MB",
      HTTP_STATUS.BAD_REQUEST,
    );
  }

  const extension = mimetype.split("/")[1];
  const key = `chat-app/avatars/${userId}-${randomUUID()}.${extension}`;

  logger.info(`Uploading avatar: userId=${userId}`);
  await s3Client.send(
    new PutObjectCommand({
      Bucket: config.s3.bucket,
      Key: key,
      Body: buffer,
      ContentType: mimetype,
    }),
  );
  logger.info(`Avatar uploaded: userId=${userId}`);

  const user = await userRepository.updateProfile(userId, { avatarUrl: key });

  if (!user) {
    throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
  }

  return shapeProfile(user);
}
