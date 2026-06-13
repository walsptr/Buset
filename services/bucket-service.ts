import {
  createBucket,
  deleteBucket,
  getBucketById,
  getBucketByName,
  updateBucket,
} from "@/repositories/bucket-repository";
import { countObjectsByBucketId } from "@/repositories/object-repository";
import { getTelegramStorageWithBotById } from "@/repositories/telegram-storage-repository";
import { writeAuditLog } from "@/services/audit-log-service";

type Actor = {
  id: string;
  actorType?: string;
};

const BUCKET_NAME_REGEX = /^(?!.*\.\.)(?!.*\.-)(?!.*-\.)[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/;

function assertValidBucketName(name: string) {
  if (!BUCKET_NAME_REGEX.test(name)) {
    throw new Error(
      "Nama bucket harus mengikuti format mirip S3: huruf kecil, angka, titik, atau dash."
    );
  }
}

async function requireVerifiedStorage(storageId: string) {
  const storage = await getTelegramStorageWithBotById(storageId);

  if (!storage) {
    throw new Error("Default storage bucket tidak ditemukan.");
  }

  if (storage.status !== "verified") {
    throw new Error("Default storage bucket harus berstatus verified.");
  }

  if (storage.botStatus !== "active") {
    throw new Error("Bot pada default storage bucket harus berstatus aktif.");
  }

  return storage;
}

export async function createBucketService(
  actor: Actor,
  input: {
    name: string;
    description?: string;
    defaultStorageId?: string;
  }
) {
  assertValidBucketName(input.name);

  const existingBucket = await getBucketByName(input.name);

  if (existingBucket) {
    throw new Error("Nama bucket sudah digunakan.");
  }

  const storage = input.defaultStorageId
    ? await requireVerifiedStorage(input.defaultStorageId)
    : null;
  const bucket = await createBucket({
    name: input.name,
    description: input.description || null,
    defaultStorageId: input.defaultStorageId ?? null,
  });

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "bucket.create",
    resourceType: "bucket",
    resourceId: bucket.id,
    metadata: {
      name: bucket.name,
      defaultStorageId: bucket.defaultStorageId,
      defaultStorageName: storage?.name ?? null,
    },
  });

  return bucket;
}

export async function updateBucketService(
  actor: Actor,
  input: {
    id: string;
    name: string;
    description?: string;
    defaultStorageId?: string;
  }
) {
  const bucket = await getBucketById(input.id);

  if (!bucket) {
    throw new Error("Bucket tidak ditemukan.");
  }

  assertValidBucketName(input.name);

  const existingBucket = await getBucketByName(input.name);

  if (existingBucket && existingBucket.id !== input.id) {
    throw new Error("Nama bucket sudah digunakan.");
  }

  const storage = input.defaultStorageId
    ? await requireVerifiedStorage(input.defaultStorageId)
    : null;
  const updatedBucket = await updateBucket(input.id, {
    name: input.name,
    description: input.description || null,
    defaultStorageId: input.defaultStorageId ?? null,
  });

  if (!updatedBucket) {
    throw new Error("Bucket gagal diperbarui.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "bucket.update",
    resourceType: "bucket",
    resourceId: updatedBucket.id,
    metadata: {
      previousName: bucket.name,
      currentName: updatedBucket.name,
      defaultStorageId: updatedBucket.defaultStorageId,
      defaultStorageName: storage?.name ?? null,
    },
  });

  return updatedBucket;
}

export async function deleteBucketService(actor: Actor, bucketId: string) {
  const bucket = await getBucketById(bucketId);

  if (!bucket) {
    throw new Error("Bucket tidak ditemukan.");
  }

  const objectCount = await countObjectsByBucketId(bucketId);

  if (objectCount > 0) {
    throw new Error("Bucket masih berisi object dan tidak dapat dihapus.");
  }

  const deletedBucket = await deleteBucket(bucketId);

  if (!deletedBucket) {
    throw new Error("Bucket gagal dihapus.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "bucket.delete",
    resourceType: "bucket",
    resourceId: deletedBucket.id,
    metadata: {
      name: deletedBucket.name,
    },
  });

  return deletedBucket;
}
