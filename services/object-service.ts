import { extname } from "node:path";

import { getBucketByName } from "@/repositories/bucket-repository";
import { decryptBotToken } from "@/lib/encryption/token-encryption";
import {
  decryptObjectPayload,
  encryptObjectPayload,
  getObjectEncryptionKeyById,
  getOrCreateActiveObjectEncryptionKey,
} from "@/lib/encryption/object-encryption";
import { S3Error } from "@/lib/s3/errors";
import {
  deleteObjectFromTelegram,
  downloadObjectFromTelegram,
  uploadObjectToTelegram,
} from "@/lib/storage/telegram-object-storage";
import { getBucketById } from "@/repositories/bucket-repository";
import {
  createObject,
  createObjectPart,
  deleteObject,
  getObjectByBucketAndKey,
  getObjectByBucketAndKeyWithParts,
  getObjectMetadataByBucketAndKey,
  getObjectDownloadRecord,
  listObjectsV2ByBucket,
} from "@/repositories/object-repository";
import { getTelegramStorageWithBotById } from "@/repositories/telegram-storage-repository";
import { writeAuditLog } from "@/services/audit-log-service";

type Actor = {
  id: string;
  actorType?: "user" | "service_account";
  accessKey?: string;
};

function getObjectContentType(file: File) {
  return file.type || "application/octet-stream";
}

function normalizeObjectKey(objectKey: string, fileName: string) {
  const normalized = objectKey.trim().replace(/^\/+/, "");

  if (!normalized) {
    throw new Error("Object key wajib diisi.");
  }

  return normalized || fileName;
}

function buildEncryptedFileName(objectKey: string) {
  const suffix = extname(objectKey);
  const baseName = objectKey.replace(/[\\/]/g, "_");

  return suffix ? `${baseName}.enc` : `${baseName}.bin.enc`;
}

async function requireBucketUploadContext(bucketId: string) {
  const bucket = await getBucketById(bucketId);

  if (!bucket) {
    throw new Error("Bucket tidak ditemukan.");
  }

  if (!bucket.defaultStorageId) {
    throw new Error("Bucket belum memiliki default storage untuk upload object.");
  }

  const storage = await getTelegramStorageWithBotById(bucket.defaultStorageId);

  if (!storage) {
    throw new Error("Default storage bucket tidak ditemukan.");
  }

  if (storage.status !== "verified") {
    throw new Error("Default storage bucket harus berstatus verified.");
  }

  if (storage.botStatus !== "active") {
    throw new Error("Bot pada default storage bucket harus aktif.");
  }

  return {
    bucket,
    storage,
  };
}

async function requireS3BucketByName(bucketName: string) {
  const bucket = await getBucketByName(bucketName);

  if (!bucket) {
    throw new S3Error("NoSuchBucket", "Bucket yang diminta tidak ditemukan.");
  }

  return bucket;
}

async function requireS3BucketUploadContextByName(bucketName: string) {
  const bucket = await requireS3BucketByName(bucketName);

  if (!bucket.defaultStorageId) {
    throw new S3Error(
      "InvalidRequest",
      "Bucket belum memiliki default storage untuk menerima PutObject."
    );
  }

  const storage = await getTelegramStorageWithBotById(bucket.defaultStorageId);

  if (!storage) {
    throw new S3Error(
      "InvalidRequest",
      "Default storage bucket tidak ditemukan untuk menerima PutObject."
    );
  }

  if (storage.status !== "verified") {
    throw new S3Error(
      "InvalidRequest",
      "Default storage bucket harus berstatus verified untuk menerima PutObject."
    );
  }

  if (storage.botStatus !== "active") {
    throw new S3Error(
      "InvalidRequest",
      "Bot pada default storage bucket harus aktif untuk menerima PutObject."
    );
  }

  return {
    bucket,
    storage,
  };
}

async function requireS3ObjectRecord(bucketName: string, objectKey: string) {
  const bucket = await requireS3BucketByName(bucketName);
  const record = await getObjectByBucketAndKeyWithParts(bucket.id, objectKey);

  if (!record) {
    throw new S3Error("NoSuchKey", "Object key yang diminta tidak ditemukan.");
  }

  return {
    bucket,
    record,
  };
}

async function requireS3ObjectMetadata(bucketName: string, objectKey: string) {
  const bucket = await requireS3BucketByName(bucketName);
  const record = await getObjectMetadataByBucketAndKey(bucket.id, objectKey);

  if (!record) {
    throw new S3Error("NoSuchKey", "Object key yang diminta tidak ditemukan.");
  }

  return {
    bucket,
    record,
  };
}

async function deleteObjectRecordAndPayload(
  actor: Actor,
  record: NonNullable<Awaited<ReturnType<typeof getObjectDownloadRecord>>>,
  options?: {
    auditAction?: string;
    skipAudit?: boolean;
  }
) {
  const storage = await getTelegramStorageWithBotById(record.telegramStorageId);
  let cleanupError: string | null = null;

  if (storage) {
    try {
      await deleteObjectFromTelegram({
        token: decryptBotToken(storage.botTokenEncrypted),
        chatId: storage.chatId,
        messageId: record.telegramMessageId,
      });
    } catch (error) {
      cleanupError =
        error instanceof Error ? error.message : "Cleanup file Telegram gagal dijalankan.";
    }
  }

  const deletedObject = await deleteObject(record.id);

  if (!deletedObject) {
    throw new Error("Object gagal dihapus.");
  }

  if (!options?.skipAudit) {
    await writeAuditLog({
      actorId: actor.id,
      actorType: actor.actorType,
      action: options?.auditAction ?? "object.delete",
      resourceType: "object",
      resourceId: deletedObject.id,
      metadata: {
        bucketId: record.bucketId,
        bucketName: record.bucketName,
        objectKey: deletedObject.objectKey,
        storageId: record.telegramStorageId,
        fileSize: record.fileSize.toString(),
        encryptedSize: record.encryptedSize.toString(),
        cleanupError,
        accessKey: actor.accessKey,
      },
    });
  }

  return deletedObject;
}

async function uploadRawObjectInternal(
  actor: Actor,
  input: {
    bucketId: string;
    objectKey: string;
    fileName: string;
    contentType: string;
    payload: Buffer;
    auditAction?: string;
  }
) {
  const { bucket, storage } = await requireBucketUploadContext(input.bucketId);
  const normalizedObjectKey = normalizeObjectKey(input.objectKey, input.fileName);
  const existingObject = await getObjectByBucketAndKey(bucket.id, normalizedObjectKey);

  if (existingObject) {
    const existingRecord = await getObjectDownloadRecord(existingObject.id);

    if (existingRecord) {
      await deleteObjectRecordAndPayload(
        {
          id: actor.id,
          actorType: actor.actorType,
          accessKey: actor.accessKey,
        },
        existingRecord,
        {
          auditAction: "object.overwrite-delete",
          skipAudit: true,
        }
      );
    }
  }

  const { record: encryptionKey, rawKey } = await getOrCreateActiveObjectEncryptionKey();
  const encryptedPayload = encryptObjectPayload(input.payload, rawKey);
  const botToken = decryptBotToken(storage.botTokenEncrypted);
  const uploadResult = await uploadObjectToTelegram({
    token: botToken,
    chatId: storage.chatId,
    fileName: buildEncryptedFileName(normalizedObjectKey),
    payload: encryptedPayload.envelope,
    caption: `Buset object ${bucket.name}/${normalizedObjectKey}`,
  });
  let createdObjectId: string | null = null;

  try {
    const object = await createObject({
      bucketId: bucket.id,
      objectKey: normalizedObjectKey,
      originalFilename: input.fileName,
      mimeType: input.contentType,
      fileSize: BigInt(input.payload.byteLength),
      encryptedSize: encryptedPayload.encryptedSize,
      checksum: encryptedPayload.checksum,
      etag: encryptedPayload.etag,
      encryptionKeyId: encryptionKey.id,
      uploadedBy: actor.actorType === "user" ? actor.id : null,
    });
    createdObjectId = object.id;

    await createObjectPart({
      objectId: object.id,
      partNumber: 1,
      telegramBotId: storage.botId,
      telegramStorageId: storage.id,
      telegramMessageId: uploadResult.messageId,
      telegramFileId: uploadResult.fileId,
      partSize: uploadResult.partSize,
    });

    await writeAuditLog({
      actorId: actor.id,
      actorType: actor.actorType,
      action: input.auditAction ?? "object.upload",
      resourceType: "object",
      resourceId: object.id,
      metadata: {
        bucketId: bucket.id,
        bucketName: bucket.name,
        objectKey: object.objectKey,
        storageId: storage.id,
        fileSize: object.fileSize.toString(),
        encryptedSize: object.encryptedSize.toString(),
        accessKey: actor.accessKey,
      },
    });

    return object;
  } catch (error) {
    try {
      await deleteObjectFromTelegram({
        token: botToken,
        chatId: storage.chatId,
        messageId: uploadResult.messageId,
      });
    } catch {
      // Best effort cleanup when database write fails after Telegram upload succeeds.
    }

    if (createdObjectId) {
      try {
        await deleteObject(createdObjectId);
      } catch {
        // Best effort cleanup when object metadata has been partially written.
      }
    }

    throw error;
  }
}

export async function uploadObjectService(
  actor: Actor,
  input: {
    bucketId: string;
    objectKey: string;
    file: File;
  }
) {
  const bucket = await getBucketById(input.bucketId);

  if (!bucket) {
    throw new Error("Bucket tidak ditemukan.");
  }

  return uploadRawObjectInternal(
    {
      id: actor.id,
      actorType: actor.actorType ?? "user",
      accessKey: actor.accessKey,
    },
    {
      bucketId: input.bucketId,
      objectKey: input.objectKey,
      fileName: input.file.name,
      contentType: getObjectContentType(input.file),
      payload: Buffer.from(await input.file.arrayBuffer()),
      auditAction: "object.upload",
    }
  );
}

export async function putObjectViaS3Service(
  actor: Actor,
  input: {
    bucketName: string;
    objectKey: string;
    fileName?: string;
    contentType: string;
    payload: Buffer;
  }
) {
  const { bucket } = await requireS3BucketUploadContextByName(input.bucketName);

  return uploadRawObjectInternal(
    {
      id: actor.id,
      actorType: actor.actorType ?? "service_account",
      accessKey: actor.accessKey,
    },
    {
      bucketId: bucket.id,
      objectKey: input.objectKey,
      fileName: input.fileName ?? input.objectKey.split("/").pop() ?? "object.bin",
      contentType: input.contentType || "application/octet-stream",
      payload: input.payload,
      auditAction: "s3.object.put",
    }
  );
}

export async function downloadObjectService(actor: Actor, objectId: string) {
  const record = await getObjectDownloadRecord(objectId);

  if (!record) {
    throw new Error("Object tidak ditemukan.");
  }

  const storage = await getTelegramStorageWithBotById(record.telegramStorageId);

  if (!storage) {
    throw new Error("Storage Telegram untuk object tidak ditemukan.");
  }

  const { rawKey } = await getObjectEncryptionKeyById(record.encryptionKeyId);
  const encryptedPayload = await downloadObjectFromTelegram({
    token: decryptBotToken(storage.botTokenEncrypted),
    fileId: record.telegramFileId,
  });
  const decryptedPayload = decryptObjectPayload(encryptedPayload, rawKey);

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "object.download",
    resourceType: "object",
    resourceId: record.id,
    metadata: {
      bucketId: record.bucketId,
      bucketName: record.bucketName,
      objectKey: record.objectKey,
      storageId: record.telegramStorageId,
      fileSize: record.fileSize.toString(),
      accessKey: actor.accessKey,
    },
  });

  return {
    fileName: record.originalFilename,
    objectKey: record.objectKey,
    mimeType: record.mimeType,
    payload: decryptedPayload,
  };
}

export async function getObjectViaS3Service(
  actor: Actor,
  input: {
    bucketName: string;
    objectKey: string;
  }
) {
  const { record } = await requireS3ObjectRecord(input.bucketName, input.objectKey);

  const storage = await getTelegramStorageWithBotById(record.telegramStorageId);

  if (!storage) {
    throw new S3Error("InvalidRequest", "Storage Telegram untuk object tidak ditemukan.");
  }

  const { rawKey } = await getObjectEncryptionKeyById(record.encryptionKeyId);
  const encryptedPayload = await downloadObjectFromTelegram({
    token: decryptBotToken(storage.botTokenEncrypted),
    fileId: record.telegramFileId,
  });
  const decryptedPayload = decryptObjectPayload(encryptedPayload, rawKey);

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "s3.object.get",
    resourceType: "object",
    resourceId: record.id,
    metadata: {
      bucketId: record.bucketId,
      bucketName: record.bucketName,
      objectKey: record.objectKey,
      storageId: record.telegramStorageId,
      fileSize: record.fileSize.toString(),
      accessKey: actor.accessKey,
    },
  });

  return {
    id: record.id,
    bucketName: record.bucketName,
    objectKey: record.objectKey,
    fileName: record.originalFilename,
    mimeType: record.mimeType,
    etag: record.etag,
    payload: decryptedPayload,
    fileSize: record.fileSize,
    encryptedSize: record.encryptedSize,
    lastModified: record.createdAt,
  };
}

export async function headObjectViaS3Service(
  actor: Actor,
  input: {
    bucketName: string;
    objectKey: string;
  }
) {
  const { bucket, record } = await requireS3ObjectMetadata(input.bucketName, input.objectKey);

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "s3.object.head",
    resourceType: "object",
    resourceId: record.id,
    metadata: {
      bucketId: record.bucketId,
      bucketName: bucket.name,
      objectKey: record.objectKey,
      fileSize: record.fileSize.toString(),
      accessKey: actor.accessKey,
    },
  });

  return record;
}

export async function deleteObjectService(actor: Actor, objectId: string) {
  const record = await getObjectDownloadRecord(objectId);

  if (!record) {
    throw new Error("Object tidak ditemukan.");
  }

  return deleteObjectRecordAndPayload(
    {
      id: actor.id,
      actorType: actor.actorType,
      accessKey: actor.accessKey,
    },
    record
  );
}

export async function deleteObjectViaS3Service(
  actor: Actor,
  input: {
    bucketName: string;
    objectKey: string;
  }
) {
  const bucket = await requireS3BucketByName(input.bucketName);
  const record = await getObjectByBucketAndKeyWithParts(bucket.id, input.objectKey);

  if (!record) {
    await writeAuditLog({
      actorId: actor.id,
      actorType: actor.actorType,
      action: "s3.object.delete",
      resourceType: "bucket",
      resourceId: bucket.id,
      metadata: {
        bucketName: bucket.name,
        objectKey: input.objectKey,
        accessKey: actor.accessKey,
        deleted: false,
        noop: true,
      },
    });

    return null;
  }

  return deleteObjectRecordAndPayload(
    {
      id: actor.id,
      actorType: actor.actorType,
      accessKey: actor.accessKey,
    },
    record,
    {
      auditAction: "s3.object.delete",
    }
  );
}

export async function listObjectsV2Service(
  actor: Actor,
  input: {
    bucketName: string;
    prefix?: string;
    startAfter?: string;
    continuationToken?: string;
    maxKeys: number;
  }
) {
  const bucket = await requireS3BucketByName(input.bucketName);

  const result = await listObjectsV2ByBucket(bucket.id, {
    prefix: input.prefix,
    startAfter: input.startAfter,
    continuationToken: input.continuationToken,
    maxKeys: input.maxKeys,
  });

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "s3.object.list-v2",
    resourceType: "bucket",
    resourceId: bucket.id,
    metadata: {
      bucketName: bucket.name,
      accessKey: actor.accessKey,
      prefix: input.prefix,
      startAfter: input.startAfter,
      maxKeys: input.maxKeys,
      returnedKeyCount: result.items.length,
      isTruncated: result.isTruncated,
    },
  });

  return {
    bucket,
    ...result,
  };
}
