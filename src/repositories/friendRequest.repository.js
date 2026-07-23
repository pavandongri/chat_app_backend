import { and, eq, inArray, or } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "../config/db.js";
import { friendRequests, users } from "../db/schema/index.js";
import { FRIEND_REQUEST_STATUS } from "../constants/status.js";
import { AppError } from "../utils/AppError.js";
import { HTTP_STATUS } from "../constants/httpStatus.js";

const sender = alias(users, "sender");
const receiver = alias(users, "receiver");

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

export async function findActiveBetween(userIdA, userIdB) {
  const [request] = await db
    .select()
    .from(friendRequests)
    .where(
      and(
        or(
          and(eq(friendRequests.senderId, userIdA), eq(friendRequests.receiverId, userIdB)),
          and(eq(friendRequests.senderId, userIdB), eq(friendRequests.receiverId, userIdA))
        ),
        inArray(friendRequests.status, [FRIEND_REQUEST_STATUS.PENDING, FRIEND_REQUEST_STATUS.ACCEPTED])
      )
    );

  return request ?? null;
}

export async function areFriends(userIdA, userIdB) {
  const request = await findActiveBetween(userIdA, userIdB);
  return request?.status === FRIEND_REQUEST_STATUS.ACCEPTED;
}

export async function createRequest({ senderId, receiverId }) {
  try {
    const [request] = await db.insert(friendRequests).values({ senderId, receiverId }).returning();
    return request;
  } catch (err) {
    if (err.code === "23505") {
      throw new AppError("A friend request is already pending between you and this user", HTTP_STATUS.CONFLICT);
    }
    throw err;
  }
}

export async function findById(id) {
  const [request] = await db.select().from(friendRequests).where(eq(friendRequests.id, id));
  return request ?? null;
}

export async function updateStatus(id, status) {
  const [request] = await db.update(friendRequests).set({ status }).where(eq(friendRequests.id, id)).returning();
  return request ?? null;
}

export async function findAcceptedFriendIds(userId) {
  const rows = await db
    .select({ senderId: friendRequests.senderId, receiverId: friendRequests.receiverId })
    .from(friendRequests)
    .where(
      and(
        eq(friendRequests.status, FRIEND_REQUEST_STATUS.ACCEPTED),
        or(eq(friendRequests.senderId, userId), eq(friendRequests.receiverId, userId))
      )
    );

  return rows.map((row) => (row.senderId === userId ? row.receiverId : row.senderId));
}

export async function findIncomingPending(userId) {
  return db
    .select({
      id: friendRequests.id,
      createdAt: friendRequests.createdAt,
      user: { id: sender.id, username: sender.username, name: sender.name, avatarUrl: sender.avatarUrl },
    })
    .from(friendRequests)
    .innerJoin(sender, eq(sender.id, friendRequests.senderId))
    .where(and(eq(friendRequests.receiverId, userId), eq(friendRequests.status, FRIEND_REQUEST_STATUS.PENDING)));
}

export async function findOutgoingPending(userId) {
  return db
    .select({
      id: friendRequests.id,
      createdAt: friendRequests.createdAt,
      user: { id: receiver.id, username: receiver.username, name: receiver.name, avatarUrl: receiver.avatarUrl },
    })
    .from(friendRequests)
    .innerJoin(receiver, eq(receiver.id, friendRequests.receiverId))
    .where(and(eq(friendRequests.senderId, userId), eq(friendRequests.status, FRIEND_REQUEST_STATUS.PENDING)));
}
