import { and, asc, count, eq, inArray, or } from "drizzle-orm";
import { db } from "../config/db.js";
import { messages } from "../db/schema/index.js";
import { MESSAGE_STATUS } from "../constants/status.js";

function conversationFilter(userIdA, userIdB) {
  return or(
    and(eq(messages.senderId, userIdA), eq(messages.receiverId, userIdB)),
    and(eq(messages.senderId, userIdB), eq(messages.receiverId, userIdA))
  );
}

export async function createMessage({ senderId, receiverId, message }) {
  const [row] = await db.insert(messages).values({ senderId, receiverId, message }).returning();
  return row;
}

export async function findById(id) {
  const [row] = await db.select().from(messages).where(eq(messages.id, id));
  return row ?? null;
}

export async function updateMessage(id, message) {
  const [row] = await db.update(messages).set({ message, editedAt: new Date() }).where(eq(messages.id, id)).returning();
  return row ?? null;
}

export async function deleteMessage(id) {
  await db.delete(messages).where(eq(messages.id, id));
}

export async function markSeen(receiverId, senderId) {
  await db
    .update(messages)
    .set({ status: MESSAGE_STATUS.SEEN })
    .where(
      and(
        eq(messages.receiverId, receiverId),
        eq(messages.senderId, senderId),
        inArray(messages.status, [MESSAGE_STATUS.SENT, MESSAGE_STATUS.DELIVERED])
      )
    );
}

export async function findConversation(userIdA, userIdB, { limit, offset }) {
  return db
    .select()
    .from(messages)
    .where(conversationFilter(userIdA, userIdB))
    .orderBy(asc(messages.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function countConversation(userIdA, userIdB) {
  const [row] = await db.select({ value: count() }).from(messages).where(conversationFilter(userIdA, userIdB));
  return row.value;
}
