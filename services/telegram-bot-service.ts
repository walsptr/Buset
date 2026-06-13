import {
  countStoragesByBotId,
} from "@/repositories/telegram-storage-repository";
import {
  createTelegramBot,
  deleteTelegramBot,
  getTelegramBotById,
  getTelegramBotByName,
  updateTelegramBot,
} from "@/repositories/telegram-bot-repository";
import { writeAuditLog } from "@/services/audit-log-service";
import { decryptBotToken, encryptBotToken } from "@/lib/encryption/token-encryption";
import { verifyTelegramBotToken } from "@/lib/telegram/verification";

type Actor = {
  id: string;
};

export async function createBotService(
  actor: Actor,
  input: {
    name: string;
    token: string;
  }
) {
  const existingBot = await getTelegramBotByName(input.name);

  if (existingBot) {
    throw new Error("Nama bot sudah digunakan.");
  }

  const bot = await createTelegramBot({
    name: input.name,
    tokenEncrypted: encryptBotToken(input.token),
    status: "pending",
    updatedAt: new Date(),
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "bot.create",
    resourceType: "telegram_bot",
    resourceId: bot.id,
    metadata: {
      name: bot.name,
      status: bot.status,
    },
  });

  return bot;
}

export async function updateBotService(
  actor: Actor,
  input: {
    id: string;
    name: string;
    token?: string;
  }
) {
  const bot = await getTelegramBotById(input.id);

  if (!bot) {
    throw new Error("Bot tidak ditemukan.");
  }

  const existingByName = await getTelegramBotByName(input.name);

  if (existingByName && existingByName.id !== input.id) {
    throw new Error("Nama bot sudah digunakan.");
  }

  const updatedBot = await updateTelegramBot(input.id, {
    name: input.name,
    tokenEncrypted: input.token ? encryptBotToken(input.token) : bot.tokenEncrypted,
    status: input.token ? "pending" : bot.status,
    lastError: input.token ? null : bot.lastError,
    updatedAt: new Date(),
  });

  if (!updatedBot) {
    throw new Error("Bot gagal diperbarui.");
  }

  await writeAuditLog({
    actorId: actor.id,
    action: "bot.update",
    resourceType: "telegram_bot",
    resourceId: updatedBot.id,
    metadata: {
      previousName: bot.name,
      currentName: updatedBot.name,
      status: updatedBot.status,
      tokenRotated: Boolean(input.token),
    },
  });

  return updatedBot;
}

export async function deleteBotService(actor: Actor, botId: string) {
  const bot = await getTelegramBotById(botId);

  if (!bot) {
    throw new Error("Bot tidak ditemukan.");
  }

  const storageCount = await countStoragesByBotId(botId);

  if (storageCount > 0) {
    throw new Error("Bot masih dipakai oleh storage dan tidak dapat dihapus.");
  }

  const deletedBot = await deleteTelegramBot(botId);

  if (!deletedBot) {
    throw new Error("Bot gagal dihapus.");
  }

  await writeAuditLog({
    actorId: actor.id,
    action: "bot.delete",
    resourceType: "telegram_bot",
    resourceId: deletedBot.id,
    metadata: {
      name: deletedBot.name,
    },
  });

  return deletedBot;
}

export async function verifyBotService(actor: Actor, botId: string) {
  const bot = await getTelegramBotById(botId);

  if (!bot) {
    throw new Error("Bot tidak ditemukan.");
  }

  const verification = await verifyTelegramBotToken(decryptBotToken(bot.tokenEncrypted));

  const updatedBot = await updateTelegramBot(botId, {
    status: verification.status,
    username: verification.profile?.username ?? null,
    telegramName: verification.profile?.first_name ?? null,
    lastVerifiedAt: verification.success ? new Date() : bot.lastVerifiedAt,
    lastError: verification.lastError,
    updatedAt: new Date(),
  });

  if (!updatedBot) {
    throw new Error("Status bot gagal diperbarui.");
  }

  await writeAuditLog({
    actorId: actor.id,
    action: "bot.verify",
    resourceType: "telegram_bot",
    resourceId: updatedBot.id,
    metadata: {
      status: updatedBot.status,
      username: updatedBot.username,
      telegramName: updatedBot.telegramName,
      lastError: updatedBot.lastError,
    },
  });

  return updatedBot;
}
