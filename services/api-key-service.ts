import {
  createApiKey,
  deleteApiKey,
  getApiKeyById,
  getApiKeyWithServiceAccountByAccessKey,
  updateApiKey,
} from "@/repositories/api-key-repository";
import { getServiceAccountById } from "@/repositories/service-account-repository";
import {
  deriveSecretKey,
  generateAccessKey,
  hashSecretKey,
  verifyDerivedSecretIntegrity,
} from "@/lib/auth/api-key";
import { writeAuditLog } from "@/services/audit-log-service";

type Actor = {
  id: string;
  actorType?: string;
};

export async function createApiKeyService(actor: Actor, serviceAccountId: string) {
  const serviceAccount = await getServiceAccountById(serviceAccountId);

  if (!serviceAccount) {
    throw new Error("Service account tidak ditemukan.");
  }

  if (!serviceAccount.isActive) {
    throw new Error("Service account harus aktif sebelum membuat API key.");
  }

  const accessKey = generateAccessKey();
  const secretKey = deriveSecretKey(accessKey);
  const apiKey = await createApiKey({
    serviceAccountId,
    accessKey,
    secretKeyHash: hashSecretKey(secretKey),
    isActive: true,
  });

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "api-key.create",
    resourceType: "api_key",
    resourceId: apiKey.id,
    metadata: {
      accessKey: apiKey.accessKey,
      serviceAccountId,
      serviceAccountName: serviceAccount.name,
    },
  });

  return {
    apiKey,
    secretKey,
  };
}

export async function updateApiKeyStatusService(
  actor: Actor,
  input: {
    id: string;
    isActive: boolean;
  }
) {
  const existing = await getApiKeyById(input.id);

  if (!existing) {
    throw new Error("API key tidak ditemukan.");
  }

  const updated = await updateApiKey(input.id, {
    isActive: input.isActive,
  });

  if (!updated) {
    throw new Error("Status API key gagal diperbarui.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: input.isActive ? "api-key.activate" : "api-key.deactivate",
    resourceType: "api_key",
    resourceId: updated.id,
    metadata: {
      accessKey: updated.accessKey,
      serviceAccountId: updated.serviceAccountId,
    },
  });

  return updated;
}

export async function deleteApiKeyService(actor: Actor, id: string) {
  const existing = await getApiKeyById(id);

  if (!existing) {
    throw new Error("API key tidak ditemukan.");
  }

  const deleted = await deleteApiKey(id);

  if (!deleted) {
    throw new Error("API key gagal dihapus.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "api-key.delete",
    resourceType: "api_key",
    resourceId: deleted.id,
    metadata: {
      accessKey: deleted.accessKey,
      serviceAccountId: deleted.serviceAccountId,
    },
  });

  return deleted;
}

export async function authenticateApiKeyAccessKey(accessKey: string) {
  const apiKey = await getApiKeyWithServiceAccountByAccessKey(accessKey);

  if (!apiKey) {
    throw new Error("InvalidAccessKeyId");
  }

  if (!apiKey.isActive || !apiKey.serviceAccountIsActive) {
    throw new Error("AccessDenied");
  }

  if (!verifyDerivedSecretIntegrity(apiKey.accessKey, apiKey.secretKeyHash)) {
    throw new Error("AccessDenied");
  }

  return apiKey;
}
