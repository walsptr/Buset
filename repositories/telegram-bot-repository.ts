import { count, desc, eq } from "drizzle-orm";

import { getDb } from "@/lib/database/db";
import { telegramBots } from "@/lib/database/schema/telegram";

export async function listTelegramBots() {
  const db = getDb();

  return db.select().from(telegramBots).orderBy(desc(telegramBots.createdAt));
}

export async function getTelegramBotById(id: string) {
  const db = getDb();

  return db.query.telegramBots.findFirst({
    where: eq(telegramBots.id, id),
  });
}

export async function getTelegramBotByName(name: string) {
  const db = getDb();

  return db.query.telegramBots.findFirst({
    where: eq(telegramBots.name, name),
  });
}

export async function createTelegramBot(values: typeof telegramBots.$inferInsert) {
  const db = getDb();
  const [bot] = await db.insert(telegramBots).values(values).returning();
  return bot;
}

export async function updateTelegramBot(
  id: string,
  values: Partial<typeof telegramBots.$inferInsert>
) {
  const db = getDb();
  const [bot] = await db
    .update(telegramBots)
    .set(values)
    .where(eq(telegramBots.id, id))
    .returning();

  return bot;
}

export async function deleteTelegramBot(id: string) {
  const db = getDb();
  const [bot] = await db.delete(telegramBots).where(eq(telegramBots.id, id)).returning();
  return bot;
}

export async function countTelegramBotsByStatus(status: string) {
  const db = getDb();
  const [result] = await db
    .select({ value: count() })
    .from(telegramBots)
    .where(eq(telegramBots.status, status));

  return result?.value ?? 0;
}
