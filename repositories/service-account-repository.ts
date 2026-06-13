import { desc, eq } from "drizzle-orm";

import { getDb } from "@/lib/database/db";
import { serviceAccounts } from "@/lib/database/schema/identity";

export async function listServiceAccounts() {
  const db = getDb();

  return db.select().from(serviceAccounts).orderBy(desc(serviceAccounts.createdAt));
}

export async function getServiceAccountById(id: string) {
  const db = getDb();

  return db.query.serviceAccounts.findFirst({
    where: eq(serviceAccounts.id, id),
  });
}

export async function getServiceAccountByName(name: string) {
  const db = getDb();

  return db.query.serviceAccounts.findFirst({
    where: eq(serviceAccounts.name, name),
  });
}

export async function createServiceAccount(values: typeof serviceAccounts.$inferInsert) {
  const db = getDb();
  const [serviceAccount] = await db.insert(serviceAccounts).values(values).returning();
  return serviceAccount;
}

export async function updateServiceAccount(
  id: string,
  values: Partial<typeof serviceAccounts.$inferInsert>
) {
  const db = getDb();
  const [serviceAccount] = await db
    .update(serviceAccounts)
    .set(values)
    .where(eq(serviceAccounts.id, id))
    .returning();

  return serviceAccount;
}

export async function deleteServiceAccount(id: string) {
  const db = getDb();
  const [serviceAccount] = await db.delete(serviceAccounts).where(eq(serviceAccounts.id, id)).returning();
  return serviceAccount;
}
