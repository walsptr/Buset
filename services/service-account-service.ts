import {
  createServiceAccount,
  deleteServiceAccount,
  getServiceAccountById,
  getServiceAccountByName,
  updateServiceAccount,
} from "@/repositories/service-account-repository";
import { getPolicyById } from "@/repositories/policy-repository";
import {
  assignPolicyToServiceAccount,
  getServiceAccountPolicyAssignment,
  listServiceAccountPolicyAssignments,
  unassignPolicyFromServiceAccount,
} from "@/repositories/permission-repository";
import { writeAuditLog } from "@/services/audit-log-service";

type Actor = {
  id: string;
  actorType?: string;
};

export async function createServiceAccountService(
  actor: Actor,
  input: {
    name: string;
    description?: string;
    isActive: boolean;
  }
) {
  const existing = await getServiceAccountByName(input.name);

  if (existing) {
    throw new Error("Nama service account sudah digunakan.");
  }

  const serviceAccount = await createServiceAccount({
    name: input.name,
    description: input.description || null,
    isActive: input.isActive,
  });

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "service-account.create",
    resourceType: "service_account",
    resourceId: serviceAccount.id,
    metadata: {
      name: serviceAccount.name,
      isActive: serviceAccount.isActive,
    },
  });

  return serviceAccount;
}

export async function listServiceAccountPoliciesService(serviceAccountId: string) {
  return listServiceAccountPolicyAssignments(serviceAccountId);
}

export async function updateServiceAccountService(
  actor: Actor,
  input: {
    id: string;
    name: string;
    description?: string;
    isActive: boolean;
  }
) {
  const serviceAccount = await getServiceAccountById(input.id);

  if (!serviceAccount) {
    throw new Error("Service account tidak ditemukan.");
  }

  const existing = await getServiceAccountByName(input.name);

  if (existing && existing.id !== input.id) {
    throw new Error("Nama service account sudah digunakan.");
  }

  const updated = await updateServiceAccount(input.id, {
    name: input.name,
    description: input.description || null,
    isActive: input.isActive,
  });

  if (!updated) {
    throw new Error("Service account gagal diperbarui.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "service-account.update",
    resourceType: "service_account",
    resourceId: updated.id,
    metadata: {
      previousName: serviceAccount.name,
      currentName: updated.name,
      isActive: updated.isActive,
    },
  });

  return updated;
}

export async function deleteServiceAccountService(actor: Actor, id: string) {
  const serviceAccount = await getServiceAccountById(id);

  if (!serviceAccount) {
    throw new Error("Service account tidak ditemukan.");
  }

  const deleted = await deleteServiceAccount(id);

  if (!deleted) {
    throw new Error("Service account gagal dihapus.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "service-account.delete",
    resourceType: "service_account",
    resourceId: deleted.id,
    metadata: {
      name: deleted.name,
    },
  });

  return deleted;
}

export async function assignPolicyToServiceAccountService(
  actor: Actor,
  input: {
    serviceAccountId: string;
    policyId: string;
  }
) {
  const [serviceAccount, policy, existing] = await Promise.all([
    getServiceAccountById(input.serviceAccountId),
    getPolicyById(input.policyId),
    getServiceAccountPolicyAssignment(input.serviceAccountId, input.policyId),
  ]);

  if (!serviceAccount) {
    throw new Error("Service account tidak ditemukan.");
  }

  if (!policy) {
    throw new Error("Policy tidak ditemukan.");
  }

  if (existing) {
    throw new Error("Policy sudah terpasang pada service account ini.");
  }

  const assignment = await assignPolicyToServiceAccount(input);

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "service-account.policy.assign",
    resourceType: "service_account",
    resourceId: serviceAccount.id,
    metadata: {
      serviceAccountName: serviceAccount.name,
      policyId: policy.id,
      policyName: policy.name,
    },
  });

  return assignment;
}

export async function unassignPolicyFromServiceAccountService(
  actor: Actor,
  assignmentId: string
) {
  const assignment = await unassignPolicyFromServiceAccount(assignmentId);

  if (!assignment) {
    throw new Error("Assignment policy service account tidak ditemukan.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "service-account.policy.unassign",
    resourceType: "service_account",
    resourceId: assignment.serviceAccountId,
    metadata: {
      policyId: assignment.policyId,
    },
  });

  return assignment;
}
