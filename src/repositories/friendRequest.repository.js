import { and, eq, or } from "drizzle-orm";
import { db } from "../config/db.js";
import { friendRequests } from "../db/schema/index.js";
import { FRIEND_REQUEST_STATUS } from "../constants/status.js";

export async function findConnectedUserIds(userId) {
  const rows = await db
    .select({ senderId: friendRequests.senderId, receiverId: friendRequests.receiverId })
    .from(friendRequests)
    .where(
      or(
        and(eq(friendRequests.senderId, userId), eq(friendRequests.status, FRIEND_REQUEST_STATUS.ACCEPTED)),
        and(eq(friendRequests.receiverId, userId), eq(friendRequests.status, FRIEND_REQUEST_STATUS.ACCEPTED)),
        and(eq(friendRequests.senderId, userId), eq(friendRequests.status, FRIEND_REQUEST_STATUS.PENDING))
      )
    );

  return rows.map((row) => (row.senderId === userId ? row.receiverId : row.senderId));
}
