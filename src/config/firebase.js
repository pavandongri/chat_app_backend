import { Buffer } from "node:buffer";
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import { logger } from "../utils/logger.js";

/**
 * `null` until `FIREBASE_SERVICE_ACCOUNT_JSON` is configured — every caller
 * treats a missing Firebase setup as "push notifications are disabled", the
 * same way `profile.service.js` treats a missing S3 config, never a crash.
 */
let messaging = null;

const encoded = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
if (encoded) {
  try {
    const serviceAccount = JSON.parse(Buffer.from(encoded, "base64").toString("utf-8"));
    const app = getApps()[0] ?? initializeApp({ credential: cert(serviceAccount) });
    messaging = getMessaging(app);
  } catch (err) {
    logger.error(`Failed to initialize Firebase Admin: ${err.message}`);
  }
} else {
  logger.warn("FIREBASE_SERVICE_ACCOUNT_JSON not set — push notifications are disabled");
}

export { messaging };
