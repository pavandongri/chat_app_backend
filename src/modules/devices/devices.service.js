import * as deviceTokenRepository from "../../repositories/deviceToken.repository.js";
import { logger } from "../../utils/logger.js";

function maskToken(token) {
  return token.length > 12 ? `${token.slice(0, 6)}...${token.slice(-6)}` : token;
}

export async function registerDevice(userId, token, platform) {
  await deviceTokenRepository.upsertToken({ userId, token, platform });
  logger.info(`Device token registered: userId=${userId}, platform=${platform}, token=${maskToken(token)}`);
}

export async function unregisterDevice(token) {
  await deviceTokenRepository.deleteToken(token);
  logger.info(`Device token unregistered: token=${maskToken(token)}`);
}
