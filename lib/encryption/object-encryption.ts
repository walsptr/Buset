import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";

import { and, desc, eq } from "drizzle-orm";

import { getDb } from "@/lib/database/db";
import { encryptionKeys } from "@/lib/database/schema/storage";
import { getObjectEncryptionSecret } from "@/lib/encryption/env";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
const OBJECT_ENVELOPE_MAGIC = Buffer.from("BST1");

function getMasterKey() {
  return createHash("sha256").update(getObjectEncryptionSecret()).digest();
}

function encryptKeyMaterial(plaintext: Buffer) {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, getMasterKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return [iv.toString("base64"), authTag.toString("base64"), encrypted.toString("base64")].join(
    "."
  );
}

function decryptKeyMaterial(ciphertext: string) {
  const [ivBase64, authTagBase64, payloadBase64] = ciphertext.split(".");

  if (!ivBase64 || !authTagBase64 || !payloadBase64) {
    throw new Error("Format encrypted_key tidak valid.");
  }

  const decipher = createDecipheriv(ALGORITHM, getMasterKey(), Buffer.from(ivBase64, "base64"));
  decipher.setAuthTag(Buffer.from(authTagBase64, "base64"));

  return Buffer.concat([
    decipher.update(Buffer.from(payloadBase64, "base64")),
    decipher.final(),
  ]);
}

export async function getOrCreateActiveObjectEncryptionKey() {
  const db = getDb();
  const [existingKey] = await db
    .select()
    .from(encryptionKeys)
    .where(eq(encryptionKeys.active, true))
    .orderBy(desc(encryptionKeys.createdAt))
    .limit(1);

  if (existingKey) {
    return {
      record: existingKey,
      rawKey: decryptKeyMaterial(existingKey.encryptedKey),
    };
  }

  const generatedKey = randomBytes(32);
  const [createdKey] = await db
    .insert(encryptionKeys)
    .values({
      name: "default-object-key",
      encryptedKey: encryptKeyMaterial(generatedKey),
      active: true,
    })
    .returning();

  return {
    record: createdKey,
    rawKey: generatedKey,
  };
}

export async function getObjectEncryptionKeyById(id: string) {
  const db = getDb();
  const [keyRecord] = await db
    .select()
    .from(encryptionKeys)
    .where(and(eq(encryptionKeys.id, id), eq(encryptionKeys.active, true)))
    .limit(1);

  if (!keyRecord) {
    throw new Error("Encryption key object tidak ditemukan atau tidak aktif.");
  }

  return {
    record: keyRecord,
    rawKey: decryptKeyMaterial(keyRecord.encryptedKey),
  };
}

export function encryptObjectPayload(payload: Buffer, key: Buffer) {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(payload), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const envelope = Buffer.concat([OBJECT_ENVELOPE_MAGIC, iv, authTag, encrypted]);

  return {
    envelope,
    encryptedSize: BigInt(envelope.byteLength),
    checksum: createHash("sha256").update(payload).digest("hex"),
    etag: createHash("md5").update(envelope).digest("hex"),
  };
}

export function decryptObjectPayload(envelope: Buffer, key: Buffer) {
  if (envelope.byteLength < OBJECT_ENVELOPE_MAGIC.byteLength + IV_LENGTH + AUTH_TAG_LENGTH) {
    throw new Error("Payload object terenkripsi tidak valid.");
  }

  const magic = envelope.subarray(0, OBJECT_ENVELOPE_MAGIC.byteLength);

  if (!magic.equals(OBJECT_ENVELOPE_MAGIC)) {
    throw new Error("Format envelope object tidak dikenali.");
  }

  const ivStart = OBJECT_ENVELOPE_MAGIC.byteLength;
  const authTagStart = ivStart + IV_LENGTH;
  const payloadStart = authTagStart + AUTH_TAG_LENGTH;

  const decipher = createDecipheriv(ALGORITHM, key, envelope.subarray(ivStart, authTagStart));
  decipher.setAuthTag(envelope.subarray(authTagStart, payloadStart));

  return Buffer.concat([decipher.update(envelope.subarray(payloadStart)), decipher.final()]);
}
