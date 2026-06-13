import { count, desc, eq, sql } from "drizzle-orm";

import { getDb } from "@/lib/database/db";
import { buckets, objects } from "@/lib/database/schema/storage";
import { telegramStorages } from "@/lib/database/schema/telegram";

export async function listBuckets() {
  const db = getDb();

  return db
    .select({
      id: buckets.id,
      name: buckets.name,
      description: buckets.description,
      defaultStorageId: buckets.defaultStorageId,
      defaultStorageName: telegramStorages.name,
      createdAt: buckets.createdAt,
      objectCount: sql<number>`cast(count(${objects.id}) as int)`,
    })
    .from(buckets)
    .leftJoin(telegramStorages, eq(buckets.defaultStorageId, telegramStorages.id))
    .leftJoin(objects, eq(objects.bucketId, buckets.id))
    .groupBy(
      buckets.id,
      buckets.name,
      buckets.description,
      buckets.defaultStorageId,
      telegramStorages.name,
      buckets.createdAt
    )
    .orderBy(desc(buckets.createdAt));
}

export async function getBucketById(id: string) {
  const db = getDb();

  return db.query.buckets.findFirst({
    where: eq(buckets.id, id),
  });
}

export async function getBucketDetailById(id: string) {
  const db = getDb();
  const [bucket] = await db
    .select({
      id: buckets.id,
      name: buckets.name,
      description: buckets.description,
      defaultStorageId: buckets.defaultStorageId,
      defaultStorageName: telegramStorages.name,
      createdAt: buckets.createdAt,
    })
    .from(buckets)
    .leftJoin(telegramStorages, eq(buckets.defaultStorageId, telegramStorages.id))
    .where(eq(buckets.id, id))
    .limit(1);

  return bucket;
}

export async function getBucketByName(name: string) {
  const db = getDb();

  return db.query.buckets.findFirst({
    where: eq(buckets.name, name),
  });
}

export async function createBucket(values: typeof buckets.$inferInsert) {
  const db = getDb();
  const [bucket] = await db.insert(buckets).values(values).returning();
  return bucket;
}

export async function updateBucket(id: string, values: Partial<typeof buckets.$inferInsert>) {
  const db = getDb();
  const [bucket] = await db.update(buckets).set(values).where(eq(buckets.id, id)).returning();
  return bucket;
}

export async function deleteBucket(id: string) {
  const db = getDb();
  const [bucket] = await db.delete(buckets).where(eq(buckets.id, id)).returning();
  return bucket;
}

export async function countBuckets() {
  const db = getDb();
  const [result] = await db.select({ value: count() }).from(buckets);
  return result?.value ?? 0;
}

export async function listBucketsForS3() {
  const db = getDb();

  return db
    .select({
      id: buckets.id,
      name: buckets.name,
      createdAt: buckets.createdAt,
    })
    .from(buckets)
    .orderBy(desc(buckets.createdAt));
}
