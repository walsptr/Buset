import { index, pgEnum, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

import { createdAtColumn, idColumn, updatedAtColumn, uuidColumn } from "./common";

export const telegramStorageTypeEnum = pgEnum("telegram_storage_type", [
  "group",
  "supergroup",
  "channel",
]);

export const telegramBots = pgTable(
  "telegram_bots",
  {
    id: idColumn(),
    name: text("name").notNull(),
    username: text("username"),
    telegramName: text("telegram_name"),
    tokenEncrypted: text("token_encrypted").notNull(),
    status: text("status").notNull(),
    lastVerifiedAt: timestamp("last_verified_at", {
      withTimezone: true,
      mode: "date",
    }),
    lastError: text("last_error"),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [
    uniqueIndex("telegram_bots_name_unique").on(table.name),
    index("telegram_bots_status_idx").on(table.status),
  ]
);

export const telegramStorages = pgTable(
  "telegram_storages",
  {
    id: idColumn(),
    name: text("name").notNull(),
    title: text("title"),
    botId: uuidColumn("bot_id").references(() => telegramBots.id, {
      onDelete: "restrict",
      onUpdate: "cascade",
    }),
    chatId: text("chat_id").notNull(),
    type: telegramStorageTypeEnum("type").notNull(),
    status: text("status").notNull(),
    lastVerifiedAt: timestamp("last_verified_at", {
      withTimezone: true,
      mode: "date",
    }),
    lastError: text("last_error"),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [
    uniqueIndex("telegram_storages_name_unique").on(table.name),
    index("telegram_storages_bot_id_idx").on(table.botId),
    index("telegram_storages_status_idx").on(table.status),
    index("telegram_storages_chat_id_idx").on(table.chatId),
  ]
);
