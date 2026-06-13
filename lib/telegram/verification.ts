import { telegramGetChat, telegramGetMe } from "@/lib/telegram/client";

export async function verifyTelegramBotToken(token: string) {
  try {
    const profile = await telegramGetMe(token);

    return {
      success: true as const,
      status: "active",
      profile,
      lastError: null,
    };
  } catch (error) {
    return {
      success: false as const,
      status: "error",
      profile: null,
      lastError: error instanceof Error ? error.message : "Verifikasi bot gagal.",
    };
  }
}

export async function verifyTelegramStorageAccess(token: string, chatId: string) {
  try {
    const chat = await telegramGetChat(token, chatId);

    return {
      success: true as const,
      status: "verified",
      chat,
      lastError: null,
    };
  } catch (error) {
    return {
      success: false as const,
      status: "error",
      chat: null,
      lastError: error instanceof Error ? error.message : "Verifikasi storage gagal.",
    };
  }
}
