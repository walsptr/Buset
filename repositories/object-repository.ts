import { and, count, desc, eq, gt, ilike, like, or, sql, sum } from "drizzle-orm";

import { getDb } from "@/lib/database/db";
import { objects, objectParts, buckets } from "@/lib/database/schema/storage";

export async function listObjectsByBucket(bucketId: string, query?: string) {
  const db = getDb();

  return db
    .select({
      id: objects.id,
      bucketId: objects.bucketId,
      objectKey: objects.objectKey,
      originalFilename: objects.originalFilename,
      mimeType: objects.mimeType,
      fileSize: objects.fileSize,
      encryptedSize: objects.encryptedSize,
      checksum: objects.checksum,
      etag: objects.etag,
      encryptionKeyId: objects.encryptionKeyId,
      uploadedBy: objects.uploadedBy,
      createdAt: objects.createdAt,
    })
    .from(objects)
    .where(
      and(
        eq(objects.bucketId, bucketId),
        query
          ? or(
              ilike(objects.objectKey, `%${query}%`),
              ilike(objects.originalFilename, `%${query}%`)
            )
          : undefined
      )
    )
    .orderBy(desc(objects.createdAt));
}

export async function getObjectById(id: string) {
  const db = getDb();

  return db.query.objects.findFirst({
    where: eq(objects.id, id),
  });
}

export async function getObjectByBucketAndKey(bucketId: string, objectKey: string) {
  const db = getDb();

  return db.query.objects.findFirst({
    where: and(eq(objects.bucketId, bucketId), eq(objects.objectKey, objectKey)),
  });
}

export async function getObjectMetadataByBucketAndKey(bucketId: string, objectKey: string) {
  const db = getDb();
  const [record] = await db
    .select({
      id: objects.id,
      bucketId: objects.bucketId,
      objectKey: objects.objectKey,
      originalFilename: objects.originalFilename,
      mimeType: objects.mimeType,
      fileSize: objects.fileSize,
      encryptedSize: objects.encryptedSize,
      checksum: objects.checksum,
      etag: objects.etag,
      encryptionKeyId: objects.encryptionKeyId,
      uploadedBy: objects.uploadedBy,
      createdAt: objects.createdAt,
    })
    .from(objects)
    .where(and(eq(objects.bucketId, bucketId), eq(objects.objectKey, objectKey)))
    .limit(1);

  return record;
}

export async function createObject(values: typeof objects.$inferInsert) {
  const db = getDb();
  const [object] = await db.insert(objects).values(values).returning();
  return object;
}

export async function deleteObject(id: string) {
  const db = getDb();
  const [object] = await db.delete(objects).where(eq(objects.id, id)).returning();
  return object;
}

export async function createObjectPart(values: typeof objectParts.$inferInsert) {
  const db = getDb();
  const [part] = await db.insert(objectParts).values(values).returning();
  return part;
}

export async function listObjectPartsByObjectId(objectId: string) {
  const db = getDb();

  return db
    .select()
    .from(objectParts)
    .where(eq(objectParts.objectId, objectId))
    .orderBy(objectParts.partNumber);
}

export async function getObjectDownloadRecord(id: string) {
  const db = getDb();
  const [record] = await db
    .select({
      id: objects.id,
      bucketId: objects.bucketId,
      bucketName: buckets.name,
      objectKey: objects.objectKey,
      originalFilename: objects.originalFilename,
      mimeType: objects.mimeType,
      fileSize: objects.fileSize,
      encryptedSize: objects.encryptedSize,
      etag: objects.etag,
      encryptionKeyId: objects.encryptionKeyId,
      createdAt: objects.createdAt,
      partId: objectParts.id,
      partNumber: objectParts.partNumber,
      telegramBotId: objectParts.telegramBotId,
      telegramStorageId: objectParts.telegramStorageId,
      telegramMessageId: objectParts.telegramMessageId,
      telegramFileId: objectParts.telegramFileId,
      partSize: objectParts.partSize,
    })
    .from(objects)
    .innerJoin(buckets, eq(objects.bucketId, buckets.id))
    .innerJoin(objectParts, eq(objectParts.objectId, objects.id))
    .where(eq(objects.id, id))
    .orderBy(objectParts.partNumber)
    .limit(1);

  return record;
}

export async function getObjectByBucketAndKeyWithParts(bucketId: string, objectKey: string) {
  const db = getDb();
  const [record] = await db
    .select({
      id: objects.id,
      bucketId: objects.bucketId,
      bucketName: buckets.name,
      objectKey: objects.objectKey,
      originalFilename: objects.originalFilename,
      mimeType: objects.mimeType,
      fileSize: objects.fileSize,
      encryptedSize: objects.encryptedSize,
      etag: objects.etag,
      encryptionKeyId: objects.encryptionKeyId,
      createdAt: objects.createdAt,
      partId: objectParts.id,
      partNumber: objectParts.partNumber,
      telegramBotId: objectParts.telegramBotId,
      telegramStorageId: objectParts.telegramStorageId,
      telegramMessageId: objectParts.telegramMessageId,
      telegramFileId: objectParts.telegramFileId,
      partSize: objectParts.partSize,
    })
    .from(objects)
    .innerJoin(buckets, eq(objects.bucketId, buckets.id))
    .innerJoin(objectParts, eq(objectParts.objectId, objects.id))
    .where(and(eq(objects.bucketId, bucketId), eq(objects.objectKey, objectKey)))
    .orderBy(objectParts.partNumber)
    .limit(1);

  return record;
}

export async function listObjectsV2ByBucket(
  bucketId: string,
  input: {
    prefix?: string;
    startAfter?: string;
    continuationToken?: string;
    maxKeys: number;
  }
) {
  const db = getDb();
  const cursor = input.continuationToken ?? input.startAfter;
  const whereConditions = [eq(objects.bucketId, bucketId)];

  if (input.prefix) {
    whereConditions.push(like(objects.objectKey, `${input.prefix}%`));
  }

  if (cursor) {
    whereConditions.push(gt(objects.objectKey, cursor));
  }

  const rows = await db
    .select({
      id: objects.id,
      objectKey: objects.objectKey,
      etag: objects.etag,
      fileSize: objects.fileSize,
      createdAt: objects.createdAt,
      originalFilename: objects.originalFilename,
      mimeType: objects.mimeType,
    })
    .from(objects)
    .where(and(...whereConditions))
    .orderBy(objects.objectKey)
    .limit(input.maxKeys + 1);

  const items = rows.slice(0, input.maxKeys);
  const next = rows.length > input.maxKeys ? rows[input.maxKeys]?.objectKey ?? null : null;

  return {
    items,
    nextContinuationCursor: next,
    isTruncated: next !== null,
  };
}

export async function countObjectsByBucketId(bucketId: string) {
  const db = getDb();
  const [result] = await db
    .select({ value: count() })
    .from(objects)
    .where(eq(objects.bucketId, bucketId));

  return result?.value ?? 0;
}

export async function countObjects() {
  const db = getDb();
  const [result] = await db.select({ value: count() }).from(objects);
  return result?.value ?? 0;
}

export async function countObjectsByUploadedUserId(userId: string) {
  const db = getDb();
  const [result] = await db
    .select({ value: count() })
    .from(objects)
    .where(eq(objects.uploadedBy, userId));

  return result?.value ?? 0;
}

export async function sumEncryptedObjectSize() {
  const db = getDb();
  const [result] = await db
    .select({
      value: sql<string>`coalesce(${sum(objects.encryptedSize)}, 0)::text`,
    })
    .from(objects);

  return BigInt(result?.value ?? "0");
}
