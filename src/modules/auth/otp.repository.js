import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "../../config/db.js";
import { otpVerifications } from "../../db/schema/index.js";

export async function createOtp({ userId, otpHash, purpose, expiresAt }) {
  const [otp] = await db
    .insert(otpVerifications)
    .values({ userId, otpHash, purpose, expiresAt })
    .returning();
  return otp;
}

export async function findLatestByUserAndPurpose(userId, purpose) {
  const [otp] = await db
    .select()
    .from(otpVerifications)
    .where(and(eq(otpVerifications.userId, userId), eq(otpVerifications.purpose, purpose)))
    .orderBy(desc(otpVerifications.createdAt))
    .limit(1);
  return otp ?? null;
}

export async function invalidateActiveByUserAndPurpose(userId, purpose) {
  await db
    .update(otpVerifications)
    .set({ consumedAt: new Date() })
    .where(
      and(
        eq(otpVerifications.userId, userId),
        eq(otpVerifications.purpose, purpose),
        isNull(otpVerifications.consumedAt)
      )
    );
}

export async function markConsumed(id) {
  await db.update(otpVerifications).set({ consumedAt: new Date() }).where(eq(otpVerifications.id, id));
}
