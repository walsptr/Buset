import { normalizePolicyDocument } from "@/lib/permissions/evaluator";
import {
  createPolicy,
  deletePolicy,
  getPolicyById,
  getPolicyByName,
  listPolicies,
  updatePolicy,
} from "@/repositories/policy-repository";
import { writeAuditLog } from "@/services/audit-log-service";

type Actor = {
  id: string;
  actorType?: string;
};

export async function listPoliciesService() {
  return listPolicies();
}

export async function createPolicyService(
  actor: Actor,
  input: {
    name: string;
    description?: string;
    document: unknown;
  }
) {
  const existing = await getPolicyByName(input.name);

  if (existing) {
    throw new Error("Nama policy sudah digunakan.");
  }

  const normalizedDocument = normalizePolicyDocument(input.document);
  const policy = await createPolicy({
    name: input.name,
    description: input.description || null,
    document: normalizedDocument,
  });

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "policy.create",
    resourceType: "policy",
    resourceId: policy.id,
    metadata: {
      name: policy.name,
    },
  });

  return policy;
}

export async function updatePolicyService(
  actor: Actor,
  input: {
    id: string;
    name: string;
    description?: string;
    document: unknown;
  }
) {
  const existingPolicy = await getPolicyById(input.id);

  if (!existingPolicy) {
    throw new Error("Policy tidak ditemukan.");
  }

  const duplicated = await getPolicyByName(input.name);

  if (duplicated && duplicated.id !== input.id) {
    throw new Error("Nama policy sudah digunakan.");
  }

  const normalizedDocument = normalizePolicyDocument(input.document);
  const updated = await updatePolicy(input.id, {
    name: input.name,
    description: input.description || null,
    document: normalizedDocument,
  });

  if (!updated) {
    throw new Error("Policy gagal diperbarui.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "policy.update",
    resourceType: "policy",
    resourceId: updated.id,
    metadata: {
      previousName: existingPolicy.name,
      currentName: updated.name,
    },
  });

  return updated;
}

export async function deletePolicyService(actor: Actor, id: string) {
  const policy = await getPolicyById(id);

  if (!policy) {
    throw new Error("Policy tidak ditemukan.");
  }

  const deleted = await deletePolicy(id);

  if (!deleted) {
    throw new Error("Policy gagal dihapus.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "policy.delete",
    resourceType: "policy",
    resourceId: deleted.id,
    metadata: {
      name: deleted.name,
    },
  });

  return deleted;
}
