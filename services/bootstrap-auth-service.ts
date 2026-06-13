import { randomUUID } from "node:crypto";

import { getLocalAuthEnv } from "@/lib/auth/local-env";
import { getUserByEmail } from "@/repositories/user-repository";
import { createLocalUserService } from "@/services/local-auth-service";
import { ensureBootstrapIamForUser } from "@/services/bootstrap-iam-service";

let bootstrapPromise: Promise<void> | null = null;

function canBootstrapFromEnv() {
  return Boolean(
    process.env.AUTH_SESSION_SECRET &&
      process.env.AUTH_BOOTSTRAP_ADMIN_EMAIL &&
      process.env.AUTH_BOOTSTRAP_ADMIN_PASSWORD &&
      process.env.AUTH_BOOTSTRAP_ADMIN_USERNAME &&
      process.env.AUTH_BOOTSTRAP_ADMIN_FULL_NAME
  );
}

async function ensureBootstrapAdmin() {
  if (!canBootstrapFromEnv()) {
    return;
  }

  const env = getLocalAuthEnv();
  let bootstrapUser = await getUserByEmail(env.AUTH_BOOTSTRAP_ADMIN_EMAIL);

  if (!bootstrapUser) {
    bootstrapUser = await createLocalUserService(
      {
        id: randomUUID(),
        actorType: "system",
      },
      {
        email: env.AUTH_BOOTSTRAP_ADMIN_EMAIL,
        username: env.AUTH_BOOTSTRAP_ADMIN_USERNAME,
        fullName: env.AUTH_BOOTSTRAP_ADMIN_FULL_NAME,
        password: env.AUTH_BOOTSTRAP_ADMIN_PASSWORD,
      }
    );
  }

  if (!bootstrapUser) {
    throw new Error("Bootstrap admin local gagal dibuat.");
  }

  await ensureBootstrapIamForUser({
    id: bootstrapUser.id,
    email: bootstrapUser.email,
  });
}

export async function bootstrapAdminIfNeeded() {
  if (!bootstrapPromise) {
    bootstrapPromise = ensureBootstrapAdmin().catch((error) => {
      bootstrapPromise = null;
      throw error;
    });
  }

  return bootstrapPromise;
}
