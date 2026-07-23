import { pgTable, uuid, text, timestamp, index, uniqueIndex } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users } from "./users.js";
import { FRIEND_REQUEST_STATUS } from "../../constants/status.js";

export const friendRequests = pgTable(
  "friend_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    senderId: uuid("sender_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    receiverId: uuid("receiver_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: text("status").notNull().default(FRIEND_REQUEST_STATUS.PENDING),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("friend_requests_sender_id_idx").on(table.senderId),
    index("friend_requests_receiver_id_idx").on(table.receiverId),
    index("friend_requests_status_idx").on(table.status),
    uniqueIndex("friend_requests_pending_pair_idx")
      .on(table.senderId, table.receiverId)
      .where(sql`${table.status} = 'PENDING'`),
  ]
);
