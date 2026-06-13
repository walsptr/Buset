import { getTelegramEnv } from "@/lib/telegram/env";
import type {
  TelegramApiFailure,
  TelegramApiSuccess,
  TelegramBotProfile,
  TelegramChat,
} from "@/lib/telegram/types";

async function telegramRequest<T>(
  token: string,
  method: string,
  params?: Record<string, string>
) {
  const env = getTelegramEnv();
  const url = new URL(`/bot${token}/${method}`, env.TELEGRAM_API_BASE_URL);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }
  }

  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
  });

  const payload = (await response.json()) as TelegramApiSuccess<T> | TelegramApiFailure;

  if (!response.ok || payload.ok === false) {
    const message =
      payload.ok === false
        ? payload.description ?? `Telegram API ${method} gagal dijalankan.`
        : `Telegram API ${method} gagal dijalankan.`;

    throw new Error(message);
  }

  return payload.result;
}

export async function telegramGetMe(token: string) {
  return telegramRequest<TelegramBotProfile>(token, "getMe");
}

export async function telegramGetChat(token: string, chatId: string) {
  return telegramRequest<TelegramChat>(token, "getChat", {
    chat_id: chatId,
  });
}
