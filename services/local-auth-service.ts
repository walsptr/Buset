import { createUser, getLocalUserByEmail, getUserByEmail, getUserById, getUserByUsername, updateUser } from "@/repositories/user-repository";
import { deleteUserSessionsByProvider } from "@/repositories/auth-session-repository";
import { hashPassword, verifyPassword } from "@/lib/auth/local-password";
import { writeAuditLog } from "@/services/audit-log-service";

type Actor = {
  id: string;
  actorType?: string;
};

export async function loginWithLocalPassword(input: {
  email: string;
  password: string;
}) {
  const user = await getLocalUserByEmail(input.email);

  if (!user || !user.passwordHash) {
    throw new Error("Email atau password tidak valid.");
  }

  if (!user.isActive) {
    throw new Error("Akun user ini sedang nonaktif.");
  }

  const matches = await verifyPassword(input.password, user.passwordHash);

  if (!matches) {
    throw new Error("Email atau password tidak valid.");
  }

  return user;
}

export async function createLocalUserService(
  actor: Actor,
  input: {
    email: string;
    username: string;
    fullName: string;
    password: string;
  }
) {
  const [existingByEmail, existingByUsername] = await Promise.all([
    getUserByEmail(input.email),
    getUserByUsername(input.username),
  ]);

  if (existingByEmail) {
    throw new Error("Email user sudah digunakan.");
  }

  if (existingByUsername) {
    throw new Error("Username user sudah digunakan.");
  }

  const passwordHash = await hashPassword(input.password);
  const user = await createUser({
    authProvider: "local",
    authUserId: null,
    passwordHash,
    email: input.email,
    username: input.username,
    fullName: input.fullName,
    avatarUrl: null,
    isActive: true,
  });

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "user.create",
    resourceType: "user",
    resourceId: user.id,
    metadata: {
      email: user.email,
      authProvider: user.authProvider,
    },
  });

  return user;
}

export async function resetLocalUserPasswordService(
  actor: Actor,
  input: {
    userId: string;
    password: string;
  }
) {
  const user = await getUserById(input.userId);

  if (!user) {
    throw new Error("User tidak ditemukan.");
  }

  if (user.authProvider !== "local") {
    throw new Error("Reset password hanya berlaku untuk user local.");
  }

  const passwordHash = await hashPassword(input.password);
  const updatedUser = await updateUser(user.id, {
    passwordHash,
    updatedAt: new Date(),
  });

  if (!updatedUser) {
    throw new Error("Password user gagal direset.");
  }

  await deleteUserSessionsByProvider(user.id, "local");

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "user.password.reset",
    resourceType: "user",
    resourceId: updatedUser.id,
    metadata: {
      email: updatedUser.email,
      authProvider: updatedUser.authProvider,
    },
  });

  return updatedUser;
}
