import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { withDefaultAvatar } from "../constants/avatar.js";
import { s3Client } from "../config/s3.js";
import { config } from "../config/index.js";

const AVATAR_SIGNED_URL_EXPIRY_SECONDS = 15 * 60; // 15 minutes

// `avatarUrl` stores either an S3 object key (set by uploadAvatar) or an
// external URL (set via updateProfile) — sign only the former.
export async function resolveAvatarUrl(avatarUrl) {
  if (!avatarUrl) return withDefaultAvatar(avatarUrl);
  if (avatarUrl.startsWith("http://") || avatarUrl.startsWith("https://")) {
    return avatarUrl;
  }

  return getSignedUrl(
    s3Client,
    new GetObjectCommand({ Bucket: config.s3.bucket, Key: avatarUrl }),
    { expiresIn: AVATAR_SIGNED_URL_EXPIRY_SECONDS },
  );
}
