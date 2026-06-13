import { and, asc, eq, or } from "drizzle-orm";

import { getDb } from "@/lib/database/db";
import { users } from "@/lib/database/schema/identity";

export async function listUsers() {
  const db = getDb();

  return db.select().from(users).orderBy(asc(users.email));
}

export async function getUserById(id: string) {
  const db = getDb();

  return db.query.users.findFirst({
    where: eq(users.id, id),
  });
}

export async function getUserByEmail(email: string) {
  const db = getDb();

  return db.query.users.findFirst({
    where: eq(users.email, email),
  });
}

export async function getUserByUsername(username: string) {
  const db = getDb();

  return db.query.users.findFirst({
    where: eq(users.username, username),
  });
}

export async function getLocalUserByEmail(email: string) {
  const db = getDb();

  return db.query.users.findFirst({
    where: and(eq(users.email, email), eq(users.authProvider, "local")),
  });
}

export async function getUserByEmailOrUsername(identity: string) {
  const db = getDb();

  return db.query.users.findFirst({
    where: or(eq(users.email, identity), eq(users.username, identity)),
  });
}

export async function createUser(values: typeof users.$inferInsert) {
  const db = getDb();
  const [user] = await db.insert(users).values(values).returning();
  return user;
}

export async function updateUser(id: string, values: Partial<typeof users.$inferInsert>) {
  const db = getDb();
  const [user] = await db.update(users).set(values).where(eq(users.id, id)).returning();
  return user;
}

export async function deleteUser(id: string) {
  const db = getDb();
  const [user] = await db.delete(users).where(eq(users.id, id)).returning();
  return user;
}
