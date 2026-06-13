import { z } from "zod";

const permissionsEnvSchema = z.object({
  IAM_BOOTSTRAP_ADMIN_EMAIL: z.email().optional(),
});

export function getPermissionsEnv() {
  return permissionsEnvSchema.parse({
    IAM_BOOTSTRAP_ADMIN_EMAIL: process.env.IAM_BOOTSTRAP_ADMIN_EMAIL,
  });
}

export function getBootstrapAdminEmail() {
  return getPermissionsEnv().IAM_BOOTSTRAP_ADMIN_EMAIL?.toLowerCase();
}
