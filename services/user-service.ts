import { getPolicyById } from "@/repositories/policy-repository";
import {
  deleteUser,
  getUserById,
  getUserByUsername,
  listUsers,
  updateUser,
} from "@/repositories/user-repository";
import { deleteUserSessionsByProvider } from "@/repositories/auth-session-repository";
import {
  assignPolicyToUser,
  getUserPolicyAssignment,
  listUserPolicyAssignments,
  unassignPolicyFromUser,
} from "@/repositories/permission-repository";
import { countObjectsByUploadedUserId } from "@/repositories/object-repository";
import { hashPassword, verifyPassword } from "@/lib/auth/local-password";
import { writeAuditLog } from "@/services/audit-log-service";
import { createLocalUserService as createLocalAuthUserService, resetLocalUserPasswordService as resetLocalAuthUserPasswordService } from "@/services/local-auth-service";

type Actor = {
  id: string;
  actorType?: string;
};

export async function listUsersService() {
  return listUsers();
}

export async function listUserPoliciesService(userId: string) {
  return listUserPolicyAssignments(userId);
}

export async function updateUserStatusService(
  actor: Actor,
  input: {
    id: string;
    isActive: boolean;
  }
) {
  const user = await getUserById(input.id);

  if (!user) {
    throw new Error("User tidak ditemukan.");
  }

  if (actor.id === user.id && input.isActive === false) {
    throw new Error("Anda tidak dapat menonaktifkan akun Anda sendiri.");
  }

  const updated = await updateUser(input.id, {
    isActive: input.isActive,
    updatedAt: new Date(),
  });

  if (!updated) {
    throw new Error("Status user gagal diperbarui.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "user.update",
    resourceType: "user",
    resourceId: updated.id,
    metadata: {
      email: updated.email,
      isActive: updated.isActive,
    },
  });

  return updated;
}

export async function assignPolicyToUserService(
  actor: Actor,
  input: {
    userId: string;
    policyId: string;
  }
) {
  const [user, policy, existing] = await Promise.all([
    getUserById(input.userId),
    getPolicyById(input.policyId),
    getUserPolicyAssignment(input.userId, input.policyId),
  ]);

  if (!user) {
    throw new Error("User tidak ditemukan.");
  }

  if (!policy) {
    throw new Error("Policy tidak ditemukan.");
  }

  if (existing) {
    throw new Error("Policy sudah terpasang pada user ini.");
  }

  const assignment = await assignPolicyToUser(input);

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "user.policy.assign",
    resourceType: "user",
    resourceId: user.id,
    metadata: {
      email: user.email,
      policyId: policy.id,
      policyName: policy.name,
    },
  });

  return assignment;
}

export async function unassignPolicyFromUserService(actor: Actor, assignmentId: string) {
  const assignment = await unassignPolicyFromUser(assignmentId);

  if (!assignment) {
    throw new Error("Assignment policy user tidak ditemukan.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "user.policy.unassign",
    resourceType: "user",
    resourceId: assignment.userId,
    metadata: {
      policyId: assignment.policyId,
    },
  });

  return assignment;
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
  return createLocalAuthUserService(actor, input);
}

export async function resetLocalUserPasswordService(
  actor: Actor,
  input: {
    userId: string;
    password: string;
  }
) {
  return resetLocalAuthUserPasswordService(actor, input);
}

export async function deleteLocalUserService(
  actor: Actor,
  input: {
    id: string;
  }
) {
  const user = await getUserById(input.id);

  if (!user) {
    throw new Error("User tidak ditemukan.");
  }

  if (user.authProvider !== "local") {
    throw new Error("Delete user hanya tersedia untuk user local.");
  }

  if (actor.id === user.id) {
    throw new Error("Anda tidak dapat menghapus akun Anda sendiri.");
  }

  const uploadedObjectCount = await countObjectsByUploadedUserId(user.id);

  if (uploadedObjectCount > 0) {
    throw new Error(
      "User ini tidak dapat dihapus karena masih direferensikan oleh object yang pernah diupload."
    );
  }

  const deleted = await deleteUser(user.id);

  if (!deleted) {
    throw new Error("User local gagal dihapus.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "user.delete",
    resourceType: "user",
    resourceId: deleted.id,
    metadata: {
      email: deleted.email,
      authProvider: deleted.authProvider,
    },
  });

  return deleted;
}

export async function updateCurrentUserProfileService(
  actor: Actor,
  input: {
    fullName: string;
    username: string;
  }
) {
  const [user, existingByUsername] = await Promise.all([
    getUserById(actor.id),
    getUserByUsername(input.username),
  ]);

  if (!user) {
    throw new Error("User tidak ditemukan.");
  }

  if (existingByUsername && existingByUsername.id !== user.id) {
    throw new Error("Username sudah digunakan.");
  }

  const updatedUser = await updateUser(user.id, {
    fullName: input.fullName,
    username: input.username,
    updatedAt: new Date(),
  });

  if (!updatedUser) {
    throw new Error("Profile user gagal diperbarui.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "user.profile.update",
    resourceType: "user",
    resourceId: updatedUser.id,
    metadata: {
      email: updatedUser.email,
      username: updatedUser.username,
      fullName: updatedUser.fullName,
    },
  });

  return updatedUser;
}

export async function changeCurrentUserPasswordService(
  actor: Actor,
  input: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }
) {
  const user = await getUserById(actor.id);

  if (!user) {
    throw new Error("User tidak ditemukan.");
  }

  if (user.authProvider !== "local") {
    throw new Error("Perubahan password mandiri hanya tersedia untuk user local.");
  }

  if (!user.passwordHash) {
    throw new Error("Password user local tidak tersedia.");
  }

  const matches = await verifyPassword(input.currentPassword, user.passwordHash);

  if (!matches) {
    throw new Error("Password saat ini tidak sesuai.");
  }

  const passwordHash = await hashPassword(input.newPassword);
  const updatedUser = await updateUser(user.id, {
    passwordHash,
    updatedAt: new Date(),
  });

  if (!updatedUser) {
    throw new Error("Password user gagal diperbarui.");
  }

  await deleteUserSessionsByProvider(user.id, "local");

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "user.password.change",
    resourceType: "user",
    resourceId: updatedUser.id,
    metadata: {
      email: updatedUser.email,
      authProvider: updatedUser.authProvider,
    },
  });

  return updatedUser;
}
