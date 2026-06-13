import { desc, eq } from "drizzle-orm";

import { getDb } from "@/lib/database/db";
import { policies } from "@/lib/database/schema/identity";

export async function listPolicies() {
  const db = getDb();

  return db.select().from(policies).orderBy(desc(policies.createdAt));
}

export async function getPolicyById(id: string) {
  const db = getDb();

  return db.query.policies.findFirst({
    where: eq(policies.id, id),
  });
}

export async function getPolicyByName(name: string) {
  const db = getDb();

  return db.query.policies.findFirst({
    where: eq(policies.name, name),
  });
}

export async function createPolicy(values: typeof policies.$inferInsert) {
  const db = getDb();
  const [policy] = await db.insert(policies).values(values).returning();
  return policy;
}

export async function updatePolicy(id: string, values: Partial<typeof policies.$inferInsert>) {
  const db = getDb();
  const [policy] = await db.update(policies).set(values).where(eq(policies.id, id)).returning();
  return policy;
}

export async function deletePolicy(id: string) {
  const db = getDb();
  const [policy] = await db.delete(policies).where(eq(policies.id, id)).returning();
  return policy;
}
