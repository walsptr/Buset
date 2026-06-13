import { createHmac, randomBytes } from "node:crypto";

import { getLocalAuthEnv } from "@/lib/auth/local-env";
import { toDashboardUser } from "@/lib/auth/user-sync";
import { createAuthSession, deleteAuthSessionByTokenHash, deleteExpiredAuthSessions, getAuthSessionUserByTokenHash, updateAuthSession } from "@/repositories/auth-session-repository";

type AuthProvider = "local" | "supabase";

function buildSessionTokenHash(token: string) {
  const env = getLocalAuthEnv();

  return createHmac("sha256", env.AUTH_SESSION_SECRET).update(token).digest("hex");
}

export function generateSessionToken() {
  return randomBytes(32).toString("hex");
}

export async function createBusetSession(input: {
  userId: string;
  provider: AuthProvider;
}) {
  const env = getLocalAuthEnv();
  const token = generateSessionToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + env.AUTH_SESSION_TTL_HOURS * 60 * 60 * 1000);

  await createAuthSession({
    userId: input.userId,
    sessionTokenHash: buildSessionTokenHash(token),
    provider: input.provider,
    expiresAt,
    lastSeenAt: now,
  });

  return {
    token,
    expiresAt,
  };
}

export async function getDashboardUserFromSessionToken(token: string) {
  await deleteExpiredAuthSessions();

  const record = await getAuthSessionUserByTokenHash(buildSessionTokenHash(token));

  if (!record) {
    return null;
  }

  if (record.expiresAt.getTime() <= Date.now()) {
    await deleteAuthSessionByTokenHash(buildSessionTokenHash(token));
    return null;
  }

  await updateAuthSession(record.sessionId, {
    lastSeenAt: new Date(),
  });

  return toDashboardUser(record);
}

export async function invalidateBusetSession(token: string) {
  return deleteAuthSessionByTokenHash(buildSessionTokenHash(token));
}
