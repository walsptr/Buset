import { z } from "zod";

import { getObjectEncryptionSecret } from "@/lib/encryption/env";

const s3EnvSchema = z.object({
  S3_REGION: z.string().min(1).optional(),
  S3_CREDENTIAL_SECRET: z.string().min(32).optional(),
});

export function getS3Env() {
  return s3EnvSchema.parse({
    S3_REGION: process.env.S3_REGION,
    S3_CREDENTIAL_SECRET: process.env.S3_CREDENTIAL_SECRET,
  });
}

export function getS3Region() {
  return getS3Env().S3_REGION ?? "us-east-1";
}

export function getS3CredentialSecret() {
  return getS3Env().S3_CREDENTIAL_SECRET ?? getObjectEncryptionSecret();
}
