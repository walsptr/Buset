import { z } from "zod";

const encryptionEnvSchema = z.object({
  TELEGRAM_BOT_TOKEN_SECRET: z
    .string()
    .min(32, "TELEGRAM_BOT_TOKEN_SECRET minimal 32 karakter."),
  OBJECT_ENCRYPTION_MASTER_KEY: z
    .string()
    .min(32, "OBJECT_ENCRYPTION_MASTER_KEY minimal 32 karakter.")
    .optional(),
});

export function getEncryptionEnv() {
  return encryptionEnvSchema.parse({
    TELEGRAM_BOT_TOKEN_SECRET: process.env.TELEGRAM_BOT_TOKEN_SECRET,
    OBJECT_ENCRYPTION_MASTER_KEY: process.env.OBJECT_ENCRYPTION_MASTER_KEY,
  });
}

export function getObjectEncryptionSecret() {
  const env = getEncryptionEnv();
  return env.OBJECT_ENCRYPTION_MASTER_KEY ?? env.TELEGRAM_BOT_TOKEN_SECRET;
}
