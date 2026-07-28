import { messaging } from "../config/firebase.js";
import * as deviceTokenRepository from "../repositories/deviceToken.repository.js";
import { logger } from "../utils/logger.js";

/**
 * Best-effort FCM push to every device registered for `userId`. A no-op if
 * Firebase isn't configured or the user has no registered device — callers
 * never treat that as a failure, same contract as `broadcast.js`'s
 * `sendToUser`. Stale tokens (uninstalled app, etc.) are pruned as they're
 * discovered rather than up front.
 */
export async function sendPushToUser(userId, { title, body, data }) {
  if (!messaging) {
    logger.warn(`Push skipped for userId=${userId}: Firebase Admin not configured`);
    return;
  }

  const tokens = await deviceTokenRepository.findTokensByUserId(userId);
  if (tokens.length === 0) {
    logger.warn(`Push skipped for userId=${userId}: no registered device tokens`);
    return;
  }

  logger.info(`Sending push to userId=${userId}: ${tokens.length} device(s), title="${title}"`);

  const stringData = Object.fromEntries(
    Object.entries(data ?? {}).map(([key, value]) => [key, String(value)]),
  );

  const response = await messaging.sendEachForMulticast({
    tokens: tokens.map((deviceToken) => deviceToken.token),
    notification: { title, body },
    data: stringData,
    android: { notification: { sound: "default", channelId: "messages" } },
    apns: { payload: { aps: { sound: "default" } } },
  });

  logger.info(
    `Push sent to userId=${userId}: ${response.successCount} succeeded, ${response.failureCount} failed`,
  );

  await Promise.all(
    response.responses.map((result, index) => {
      if (!result.success) {
        logger.error(
          `Push failed for userId=${userId}, token=${tokens[index].token.slice(0, 6)}...: ${result.error?.code ?? result.error?.message}`,
        );
        if (result.error?.code === "messaging/registration-token-not-registered") {
          return deviceTokenRepository.deleteToken(tokens[index].token);
        }
      }
      return null;
    }),
  );
}
