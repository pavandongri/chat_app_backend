import { eq } from "drizzle-orm";
import { db } from "../config/db.js";
import { deviceTokens } from "../db/schema/index.js";

/**
 * A token belongs to whichever user most recently registered it — a device
 * can log into a different account, so re-registering an existing token
 * repoints it instead of erroring.
 */
export async function upsertToken({ userId, token, platform }) {
  const [existing] = await db.select().from(deviceTokens).where(eq(deviceTokens.token, token));
  if (existing) {
    const [updated] = await db
      .update(deviceTokens)
      .set({ userId, platform })
      .where(eq(deviceTokens.token, token))
      .returning();
    return updated;
  }

  const [created] = await db.insert(deviceTokens).values({ userId, token, platform }).returning();
  return created;
}

export async function deleteToken(token) {
  await db.delete(deviceTokens).where(eq(deviceTokens.token, token));
}

export async function findTokensByUserId(userId) {
  return db.select().from(deviceTokens).where(eq(deviceTokens.userId, userId));
}
