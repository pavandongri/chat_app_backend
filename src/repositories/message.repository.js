import { and, asc, count, eq, inArray, ne, or, sql } from "drizzle-orm";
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

/** Returns true if this call actually flipped at least one row to SEEN. */
export async function markSeen(receiverId, senderId) {
  const updated = await db
    .update(messages)
    .set({ status: MESSAGE_STATUS.SEEN })
    .where(
      and(
        eq(messages.receiverId, receiverId),
        eq(messages.senderId, senderId),
        inArray(messages.status, [MESSAGE_STATUS.SENT, MESSAGE_STATUS.DELIVERED])
      )
    )
    .returning({ id: messages.id });

  return updated.length > 0;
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

/**
 * One entry per conversation partner of `userId`: their most recent message
 * plus how many of their messages to `userId` aren't SEEN yet. Read-only —
 * unlike `markSeen`, this must never be called as a side effect of viewing
 * a single conversation.
 */
export async function findConversationsForUser(userId) {
  const { rows: latest } = await db.execute(sql`
    SELECT DISTINCT ON (partner_id)
      partner_id, id, sender_id, receiver_id, message, status, created_at, edited_at
    FROM (
      SELECT
        CASE WHEN sender_id = ${userId} THEN receiver_id ELSE sender_id END AS partner_id,
        id, sender_id, receiver_id, message, status, created_at, edited_at
      FROM messages
      WHERE sender_id = ${userId} OR receiver_id = ${userId}
    ) partner_messages
    ORDER BY partner_id, created_at DESC
  `);

  const unread = await db
    .select({ partnerId: messages.senderId, unreadCount: count() })
    .from(messages)
    .where(and(eq(messages.receiverId, userId), ne(messages.status, MESSAGE_STATUS.SEEN)))
    .groupBy(messages.senderId);
  const unreadByPartner = new Map(unread.map((row) => [row.partnerId, Number(row.unreadCount)]));

  return latest.map((row) => ({
    friendId: row.partner_id,
    lastMessage: {
      id: row.id,
      senderId: row.sender_id,
      receiverId: row.receiver_id,
      message: row.message,
      status: row.status,
      editedAt: row.edited_at,
      createdAt: row.created_at,
    },
    unreadCount: unreadByPartner.get(row.partner_id) ?? 0,
  }));
}
