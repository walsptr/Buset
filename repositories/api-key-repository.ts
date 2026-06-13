import { desc, eq } from "drizzle-orm";

import { getDb } from "@/lib/database/db";
import { apiKeys, serviceAccounts } from "@/lib/database/schema/identity";

export async function listApiKeys() {
  const db = getDb();

  return db
    .select({
      id: apiKeys.id,
      serviceAccountId: apiKeys.serviceAccountId,
      serviceAccountName: serviceAccounts.name,
      accessKey: apiKeys.accessKey,
      secretKeyHash: apiKeys.secretKeyHash,
      isActive: apiKeys.isActive,
      serviceAccountIsActive: serviceAccounts.isActive,
      createdAt: apiKeys.createdAt,
    })
    .from(apiKeys)
    .innerJoin(serviceAccounts, eq(apiKeys.serviceAccountId, serviceAccounts.id))
    .orderBy(desc(apiKeys.createdAt));
}

export async function listApiKeysByServiceAccountId(serviceAccountId: string) {
  const db = getDb();

  return db.query.apiKeys.findMany({
    where: eq(apiKeys.serviceAccountId, serviceAccountId),
    orderBy: [desc(apiKeys.createdAt)],
  });
}

export async function getApiKeyById(id: string) {
  const db = getDb();

  return db.query.apiKeys.findFirst({
    where: eq(apiKeys.id, id),
  });
}

export async function getApiKeyWithServiceAccountByAccessKey(accessKey: string) {
  const db = getDb();
  const [apiKey] = await db
    .select({
      id: apiKeys.id,
      serviceAccountId: apiKeys.serviceAccountId,
      accessKey: apiKeys.accessKey,
      secretKeyHash: apiKeys.secretKeyHash,
      isActive: apiKeys.isActive,
      createdAt: apiKeys.createdAt,
      serviceAccountName: serviceAccounts.name,
      serviceAccountIsActive: serviceAccounts.isActive,
    })
    .from(apiKeys)
    .innerJoin(serviceAccounts, eq(apiKeys.serviceAccountId, serviceAccounts.id))
    .where(eq(apiKeys.accessKey, accessKey))
    .limit(1);

  return apiKey;
}

export async function createApiKey(values: typeof apiKeys.$inferInsert) {
  const db = getDb();
  const [apiKey] = await db.insert(apiKeys).values(values).returning();
  return apiKey;
}

export async function updateApiKey(id: string, values: Partial<typeof apiKeys.$inferInsert>) {
  const db = getDb();
  const [apiKey] = await db.update(apiKeys).set(values).where(eq(apiKeys.id, id)).returning();
  return apiKey;
}

export async function deleteApiKey(id: string) {
  const db = getDb();
  const [apiKey] = await db.delete(apiKeys).where(eq(apiKeys.id, id)).returning();
  return apiKey;
}
