import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

import { getEncryptionEnv } from "@/lib/encryption/env";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

function getKey() {
  const env = getEncryptionEnv();

  return createHash("sha256").update(env.TELEGRAM_BOT_TOKEN_SECRET).digest();
}

export function encryptBotToken(token: string) {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return [iv.toString("base64"), authTag.toString("base64"), encrypted.toString("base64")].join(
    "."
  );
}

export function decryptBotToken(ciphertext: string) {
  const [ivBase64, authTagBase64, payloadBase64] = ciphertext.split(".");

  if (!ivBase64 || !authTagBase64 || !payloadBase64) {
    throw new Error("Format token terenkripsi tidak valid.");
  }

  const decipher = createDecipheriv(ALGORITHM, getKey(), Buffer.from(ivBase64, "base64"));
  decipher.setAuthTag(Buffer.from(authTagBase64, "base64"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(payloadBase64, "base64")),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}
