import {
  createTelegramStorage,
  deleteTelegramStorage,
  getTelegramStorageById,
  getTelegramStorageByName,
  updateTelegramStorage,
} from "@/repositories/telegram-storage-repository";
import { getTelegramBotById } from "@/repositories/telegram-bot-repository";
import { writeAuditLog } from "@/services/audit-log-service";
import { decryptBotToken } from "@/lib/encryption/token-encryption";
import { verifyTelegramStorageAccess } from "@/lib/telegram/verification";

type Actor = {
  id: string;
};

async function requireActiveBot(botId: string) {
  const bot = await getTelegramBotById(botId);

  if (!bot) {
    throw new Error("Bot tidak ditemukan.");
  }

  if (bot.status !== "active") {
    throw new Error("Storage hanya bisa memakai bot dengan status aktif.");
  }

  return bot;
}

export async function createStorageService(
  actor: Actor,
  input: {
    name: string;
    botId: string;
    chatId: string;
    type: "group" | "supergroup" | "channel";
  }
) {
  const existingStorage = await getTelegramStorageByName(input.name);

  if (existingStorage) {
    throw new Error("Nama storage sudah digunakan.");
  }

  await requireActiveBot(input.botId);

  const storage = await createTelegramStorage({
    name: input.name,
    botId: input.botId,
    chatId: input.chatId,
    type: input.type,
    status: "pending",
    updatedAt: new Date(),
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "storage.create",
    resourceType: "telegram_storage",
    resourceId: storage.id,
    metadata: {
      name: storage.name,
      botId: storage.botId,
      type: storage.type,
      status: storage.status,
    },
  });

  return storage;
}

export async function updateStorageService(
  actor: Actor,
  input: {
    id: string;
    name: string;
    botId: string;
    chatId: string;
    type: "group" | "supergroup" | "channel";
  }
) {
  const storage = await getTelegramStorageById(input.id);

  if (!storage) {
    throw new Error("Storage tidak ditemukan.");
  }

  const existingByName = await getTelegramStorageByName(input.name);

  if (existingByName && existingByName.id !== input.id) {
    throw new Error("Nama storage sudah digunakan.");
  }

  await requireActiveBot(input.botId);

  const updatedStorage = await updateTelegramStorage(input.id, {
    name: input.name,
    botId: input.botId,
    chatId: input.chatId,
    type: input.type,
    status: "pending",
    title: null,
    lastError: null,
    updatedAt: new Date(),
  });

  if (!updatedStorage) {
    throw new Error("Storage gagal diperbarui.");
  }

  await writeAuditLog({
    actorId: actor.id,
    action: "storage.update",
    resourceType: "telegram_storage",
    resourceId: updatedStorage.id,
    metadata: {
      previousName: storage.name,
      currentName: updatedStorage.name,
      botId: updatedStorage.botId,
      type: updatedStorage.type,
      status: updatedStorage.status,
    },
  });

  return updatedStorage;
}

export async function deleteStorageService(actor: Actor, storageId: string) {
  const storage = await getTelegramStorageById(storageId);

  if (!storage) {
    throw new Error("Storage tidak ditemukan.");
  }

  const deletedStorage = await deleteTelegramStorage(storageId);

  if (!deletedStorage) {
    throw new Error("Storage gagal dihapus.");
  }

  await writeAuditLog({
    actorId: actor.id,
    action: "storage.delete",
    resourceType: "telegram_storage",
    resourceId: deletedStorage.id,
    metadata: {
      name: deletedStorage.name,
      chatId: deletedStorage.chatId,
    },
  });

  return deletedStorage;
}

export async function verifyStorageService(actor: Actor, storageId: string) {
  const storage = await getTelegramStorageById(storageId);

  if (!storage) {
    throw new Error("Storage tidak ditemukan.");
  }

  const bot = await requireActiveBot(storage.botId);
  const verification = await verifyTelegramStorageAccess(
    decryptBotToken(bot.tokenEncrypted),
    storage.chatId
  );

  const updatedStorage = await updateTelegramStorage(storageId, {
    status: verification.status,
    title: verification.chat?.title ?? null,
    lastVerifiedAt: verification.success ? new Date() : storage.lastVerifiedAt,
    lastError: verification.lastError,
    updatedAt: new Date(),
  });

  if (!updatedStorage) {
    throw new Error("Status storage gagal diperbarui.");
  }

  await writeAuditLog({
    actorId: actor.id,
    action: "storage.verify",
    resourceType: "telegram_storage",
    resourceId: updatedStorage.id,
    metadata: {
      status: updatedStorage.status,
      title: updatedStorage.title,
      lastError: updatedStorage.lastError,
    },
  });

  return updatedStorage;
}
