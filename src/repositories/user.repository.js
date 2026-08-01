import { and, eq, ilike, inArray, notInArray } from "drizzle-orm";
import { db } from "../config/db.js";
import { users } from "../db/schema/index.js";
import { AppError } from "../utils/AppError.js";
import { HTTP_STATUS } from "../constants/httpStatus.js";

export async function createUser({ username, name, gender, email, passwordHash }) {
  try {
    const [user] = await db.insert(users).values({ username, name, gender, email, passwordHash }).returning();
    return user;
  } catch (err) {
    if (err.code === "23505") {
      throw new AppError("Username or email already in use", HTTP_STATUS.CONFLICT);
    }
    throw err;
  }
}

export async function findByEmail(email) {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  return user ?? null;
}

export async function findByUsername(username) {
  const [user] = await db.select().from(users).where(eq(users.username, username));
  return user ?? null;
}

export async function findById(id) {
  const [user] = await db.select().from(users).where(eq(users.id, id));
  return user ?? null;
}

export async function markEmailVerified(userId) {
  await db.update(users).set({ isEmailVerified: true }).where(eq(users.id, userId));
}

export async function updatePassword(userId, passwordHash) {
  await db.update(users).set({ passwordHash }).where(eq(users.id, userId));
}

export async function updateProfile(userId, fields) {
  try {
    const [user] = await db.update(users).set(fields).where(eq(users.id, userId)).returning();
    return user;
  } catch (err) {
    if (err.code === "23505") {
      throw new AppError("Username or email already in use", HTTP_STATUS.CONFLICT);
    }
    throw err;
  }
}

export async function updateLastSeen(userId) {
  const [user] = await db.update(users).set({ lastSeen: new Date() }).where(eq(users.id, userId)).returning();
  return user ?? null;
}

export async function findByIds(ids) {
  if (ids.length === 0) return [];
  return db.select().from(users).where(inArray(users.id, ids));
}

export async function searchByName(currentUserId, excludeIds, name) {
  const conditions = [notInArray(users.id, [currentUserId, ...excludeIds])];
  if (name) {
    conditions.push(ilike(users.name, `%${name}%`));
  }

  return db
    .select({ id: users.id, username: users.username, name: users.name, avatarUrl: users.avatarUrl })
    .from(users)
    .where(and(...conditions))
    .limit(10);
}
