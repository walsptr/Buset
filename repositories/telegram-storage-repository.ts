import { count, desc, eq } from "drizzle-orm";

import { getDb } from "@/lib/database/db";
import { telegramBots, telegramStorages } from "@/lib/database/schema/telegram";

export async function listTelegramStorages() {
  const db = getDb();

  return db
    .select({
      id: telegramStorages.id,
      name: telegramStorages.name,
      title: telegramStorages.title,
      botId: telegramStorages.botId,
      botName: telegramBots.name,
      chatId: telegramStorages.chatId,
      type: telegramStorages.type,
      status: telegramStorages.status,
      lastVerifiedAt: telegramStorages.lastVerifiedAt,
      lastError: telegramStorages.lastError,
      createdAt: telegramStorages.createdAt,
      updatedAt: telegramStorages.updatedAt,
    })
    .from(telegramStorages)
    .innerJoin(telegramBots, eq(telegramStorages.botId, telegramBots.id))
    .orderBy(desc(telegramStorages.createdAt));
}

export async function listVerifiedTelegramStorages() {
  const db = getDb();

  return db
    .select({
      id: telegramStorages.id,
      name: telegramStorages.name,
      title: telegramStorages.title,
      botId: telegramStorages.botId,
      botName: telegramBots.name,
      chatId: telegramStorages.chatId,
      type: telegramStorages.type,
      status: telegramStorages.status,
    })
    .from(telegramStorages)
    .innerJoin(telegramBots, eq(telegramStorages.botId, telegramBots.id))
    .where(eq(telegramStorages.status, "verified"))
    .orderBy(desc(telegramStorages.createdAt));
}

export async function getTelegramStorageById(id: string) {
  const db = getDb();

  return db.query.telegramStorages.findFirst({
    where: eq(telegramStorages.id, id),
  });
}

export async function getTelegramStorageWithBotById(id: string) {
  const db = getDb();
  const [storage] = await db
    .select({
      id: telegramStorages.id,
      name: telegramStorages.name,
      title: telegramStorages.title,
      botId: telegramStorages.botId,
      botName: telegramBots.name,
      botStatus: telegramBots.status,
      botTokenEncrypted: telegramBots.tokenEncrypted,
      chatId: telegramStorages.chatId,
      type: telegramStorages.type,
      status: telegramStorages.status,
      lastVerifiedAt: telegramStorages.lastVerifiedAt,
      lastError: telegramStorages.lastError,
    })
    .from(telegramStorages)
    .innerJoin(telegramBots, eq(telegramStorages.botId, telegramBots.id))
    .where(eq(telegramStorages.id, id))
    .limit(1);

  return storage;
}

export async function getTelegramStorageByName(name: string) {
  const db = getDb();

  return db.query.telegramStorages.findFirst({
    where: eq(telegramStorages.name, name),
  });
}

export async function createTelegramStorage(values: typeof telegramStorages.$inferInsert) {
  const db = getDb();
  const [storage] = await db.insert(telegramStorages).values(values).returning();
  return storage;
}

export async function updateTelegramStorage(
  id: string,
  values: Partial<typeof telegramStorages.$inferInsert>
) {
  const db = getDb();
  const [storage] = await db
    .update(telegramStorages)
    .set(values)
    .where(eq(telegramStorages.id, id))
    .returning();

  return storage;
}

export async function deleteTelegramStorage(id: string) {
  const db = getDb();
  const [storage] = await db
    .delete(telegramStorages)
    .where(eq(telegramStorages.id, id))
    .returning();

  return storage;
}

export async function countStoragesByBotId(botId: string) {
  const db = getDb();
  const [result] = await db
    .select({ value: count() })
    .from(telegramStorages)
    .where(eq(telegramStorages.botId, botId));

  return result?.value ?? 0;
}

export async function countTelegramStoragesByStatus(status: string) {
  const db = getDb();
  const [result] = await db
    .select({ value: count() })
    .from(telegramStorages)
    .where(eq(telegramStorages.status, status));

  return result?.value ?? 0;
}
