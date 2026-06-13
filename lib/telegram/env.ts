import { z } from "zod";

const telegramEnvSchema = z.object({
  TELEGRAM_API_BASE_URL: z.url("TELEGRAM_API_BASE_URL harus berupa URL valid."),
});

export function getTelegramEnv() {
  return telegramEnvSchema.parse({
    TELEGRAM_API_BASE_URL:
      process.env.TELEGRAM_API_BASE_URL ?? "https://api.telegram.org",
  });
}
