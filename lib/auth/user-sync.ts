import type { User } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";

import { getDb } from "@/lib/database/db";
import { users } from "@/lib/database/schema/identity";
import type { DashboardUser } from "@/lib/auth/types";

function deriveUsername(user: User) {
  const metadataUsername = user.user_metadata.username;

  if (typeof metadataUsername === "string" && metadataUsername.trim().length > 0) {
    return metadataUsername.trim();
  }

  return user.email?.split("@")[0] ?? `user-${user.id.slice(0, 8)}`;
}

function deriveFullName(user: User) {
  const fullName = user.user_metadata.full_name;

  if (typeof fullName === "string" && fullName.trim().length > 0) {
    return fullName.trim();
  }

  return null;
}

function deriveAvatarUrl(user: User) {
  const avatarUrl = user.user_metadata.avatar_url;

  if (typeof avatarUrl === "string" && avatarUrl.trim().length > 0) {
    return avatarUrl.trim();
  }

  return null;
}

export function toDashboardUser(user: typeof users.$inferSelect): DashboardUser {
  return {
    id: user.id,
    authUserId: user.authUserId,
    authProvider: user.authProvider,
    email: user.email,
    username: user.username,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl,
    isActive: user.isActive,
  };
}

export async function getLocalUserByAuthId(authUserId: string) {
  const db = getDb();
  const localUser = await db.query.users.findFirst({
    where: eq(users.authUserId, authUserId),
  });

  return localUser ? toDashboardUser(localUser) : null;
}

export async function upsertLocalUserFromAuthUser(user: User) {
  if (!user.email) {
    throw new Error("User Supabase tidak memiliki email.");
  }

  const db = getDb();
  const existingByAuthId = await db.query.users.findFirst({
    where: eq(users.authUserId, user.id),
  });

  if (existingByAuthId) {
    const [updatedUser] = await db
      .update(users)
      .set({
        email: user.email,
        authProvider: "supabase",
        username: deriveUsername(user),
        fullName: deriveFullName(user),
        avatarUrl: deriveAvatarUrl(user),
        passwordHash: null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, existingByAuthId.id))
      .returning();

    return toDashboardUser(updatedUser);
  }

  const existingByEmail = await db.query.users.findFirst({
    where: eq(users.email, user.email),
  });

  if (existingByEmail) {
    throw new Error(
      "Email ini sudah digunakan oleh user Buset lain. Gunakan akun yang sudah ada atau email berbeda."
    );
  }

  const [localUser] = await db
    .insert(users)
    .values({
      authUserId: user.id,
      authProvider: "supabase",
      email: user.email,
      username: deriveUsername(user),
      fullName: deriveFullName(user),
      avatarUrl: deriveAvatarUrl(user),
      passwordHash: null,
      isActive: true,
      updatedAt: new Date(),
    })
    .returning();

  return toDashboardUser(localUser);
}
