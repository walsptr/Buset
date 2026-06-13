import { GLOBAL_RESOURCE } from "@/lib/permissions/constants";

export function buildGlobalResource() {
  return GLOBAL_RESOURCE;
}

export function buildBucketResource(bucketName: string) {
  return `bucket:${bucketName}`;
}

export function buildObjectResource(bucketName: string, objectKey: string) {
  return `object:${bucketName}/${objectKey}`;
}

export function buildBotResource(botId: string) {
  return `bot:${botId}`;
}

export function buildStorageResource(storageId: string) {
  return `storage:${storageId}`;
}

export function buildUserResource(userId: string) {
  return `user:${userId}`;
}

export function buildGroupResource(groupId: string) {
  return `group:${groupId}`;
}

export function buildPolicyResource(policyId: string) {
  return `policy:${policyId}`;
}

export function buildAuditLogsResource() {
  return "audit:logs";
}

export function buildServiceAccountResource(serviceAccountId: string) {
  return `service-account:${serviceAccountId}`;
}

export function buildApiKeyResource(apiKeyId: string) {
  return `api-key:${apiKeyId}`;
}
