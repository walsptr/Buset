import { and, eq, lt } from "drizzle-orm";

import { getDb } from "@/lib/database/db";
import { authSessions, users } from "@/lib/database/schema/identity";

export async function createAuthSession(values: typeof authSessions.$inferInsert) {
  const db = getDb();
  const [session] = await db.insert(authSessions).values(values).returning();
  return session;
}

export async function getAuthSessionByTokenHash(sessionTokenHash: string) {
  const db = getDb();

  return db.query.authSessions.findFirst({
    where: eq(authSessions.sessionTokenHash, sessionTokenHash),
  });
}

export async function getAuthSessionUserByTokenHash(sessionTokenHash: string) {
  const db = getDb();
  const [record] = await db
    .select({
      sessionId: authSessions.id,
      userId: authSessions.userId,
      provider: authSessions.provider,
      expiresAt: authSessions.expiresAt,
      lastSeenAt: authSessions.lastSeenAt,
      id: users.id,
      authUserId: users.authUserId,
      authProvider: users.authProvider,
      email: users.email,
      username: users.username,
      fullName: users.fullName,
      avatarUrl: users.avatarUrl,
      isActive: users.isActive,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
      passwordHash: users.passwordHash,
    })
    .from(authSessions)
    .innerJoin(users, eq(authSessions.userId, users.id))
    .where(eq(authSessions.sessionTokenHash, sessionTokenHash))
    .limit(1);

  return record;
}

export async function updateAuthSession(
  id: string,
  values: Partial<typeof authSessions.$inferInsert>
) {
  const db = getDb();
  const [session] = await db
    .update(authSessions)
    .set(values)
    .where(eq(authSessions.id, id))
    .returning();

  return session;
}

export async function deleteAuthSession(id: string) {
  const db = getDb();
  const [session] = await db.delete(authSessions).where(eq(authSessions.id, id)).returning();
  return session;
}

export async function deleteAuthSessionByTokenHash(sessionTokenHash: string) {
  const db = getDb();
  const [session] = await db
    .delete(authSessions)
    .where(eq(authSessions.sessionTokenHash, sessionTokenHash))
    .returning();
  return session;
}

export async function deleteExpiredAuthSessions(referenceDate = new Date()) {
  const db = getDb();
  return db.delete(authSessions).where(lt(authSessions.expiresAt, referenceDate));
}

export async function deleteUserSessionsByProvider(userId: string, provider: "local" | "supabase") {
  const db = getDb();

  return db
    .delete(authSessions)
    .where(and(eq(authSessions.userId, userId), eq(authSessions.provider, provider)));
}
