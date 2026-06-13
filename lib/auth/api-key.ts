import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

import { getS3CredentialSecret } from "@/lib/s3/env";

const LEGACY_ACCESS_KEY_PREFIX = "BUSET";

function sha256Hex(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function generateAccessKey() {
  return randomBytes(16).toString("hex").toUpperCase();
}

function isLegacyAccessKey(accessKey: string) {
  return accessKey.startsWith(LEGACY_ACCESS_KEY_PREFIX);
}

function deriveSecretMaterial(accessKey: string) {
  return createHmac("sha256", getS3CredentialSecret()).update(accessKey).digest("base64url");
}

export function deriveSecretKey(accessKey: string) {
  const secret = deriveSecretMaterial(accessKey);

  if (isLegacyAccessKey(accessKey)) {
    return `buset_${secret}`;
  }

  return secret;
}

export function hashSecretKey(secretKey: string) {
  return sha256Hex(secretKey);
}

export function verifySecretKey(secretKey: string, secretKeyHash: string) {
  const left = Buffer.from(hashSecretKey(secretKey), "utf8");
  const right = Buffer.from(secretKeyHash, "utf8");

  if (left.byteLength !== right.byteLength) {
    return false;
  }

  return timingSafeEqual(left, right);
}

export function verifyDerivedSecretIntegrity(accessKey: string, secretKeyHash: string) {
  return verifySecretKey(deriveSecretKey(accessKey), secretKeyHash);
}
