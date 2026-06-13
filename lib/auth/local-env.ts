import { z } from "zod";

const localAuthEnvSchema = z.object({
  AUTH_SESSION_SECRET: z
    .string()
    .min(32, "AUTH_SESSION_SECRET minimal 32 karakter."),
  AUTH_SESSION_TTL_HOURS: z.coerce
    .number()
    .int()
    .positive("AUTH_SESSION_TTL_HOURS harus lebih dari 0.")
    .default(24),
  AUTH_BOOTSTRAP_ADMIN_EMAIL: z.email("AUTH_BOOTSTRAP_ADMIN_EMAIL harus berupa email valid."),
  AUTH_BOOTSTRAP_ADMIN_PASSWORD: z
    .string()
    .min(8, "AUTH_BOOTSTRAP_ADMIN_PASSWORD minimal 8 karakter."),
  AUTH_BOOTSTRAP_ADMIN_USERNAME: z
    .string()
    .min(3, "AUTH_BOOTSTRAP_ADMIN_USERNAME minimal 3 karakter.")
    .max(32, "AUTH_BOOTSTRAP_ADMIN_USERNAME maksimal 32 karakter."),
  AUTH_BOOTSTRAP_ADMIN_FULL_NAME: z
    .string()
    .min(3, "AUTH_BOOTSTRAP_ADMIN_FULL_NAME minimal 3 karakter.")
    .max(120, "AUTH_BOOTSTRAP_ADMIN_FULL_NAME maksimal 120 karakter."),
});

export function getLocalAuthEnv() {
  return localAuthEnvSchema.parse({
    AUTH_SESSION_SECRET: process.env.AUTH_SESSION_SECRET,
    AUTH_SESSION_TTL_HOURS: process.env.AUTH_SESSION_TTL_HOURS ?? "24",
    AUTH_BOOTSTRAP_ADMIN_EMAIL: process.env.AUTH_BOOTSTRAP_ADMIN_EMAIL,
    AUTH_BOOTSTRAP_ADMIN_PASSWORD: process.env.AUTH_BOOTSTRAP_ADMIN_PASSWORD,
    AUTH_BOOTSTRAP_ADMIN_USERNAME: process.env.AUTH_BOOTSTRAP_ADMIN_USERNAME,
    AUTH_BOOTSTRAP_ADMIN_FULL_NAME: process.env.AUTH_BOOTSTRAP_ADMIN_FULL_NAME,
  });
}
