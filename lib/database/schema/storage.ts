import {
  bigint,
  boolean,
  index,
  integer,
  pgTable,
  text,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { users } from "./identity";
import { createdAtColumn, idColumn, uuidColumn } from "./common";
import { telegramBots, telegramStorages } from "./telegram";

export const encryptionKeys = pgTable("encryption_keys", {
  id: idColumn(),
  name: text("name").notNull(),
  encryptedKey: text("encrypted_key").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: createdAtColumn(),
});

export const buckets = pgTable(
  "buckets",
  {
    id: idColumn(),
    name: text("name").notNull(),
    description: text("description"),
    defaultStorageId: uuid("default_storage_id").references(
      () => telegramStorages.id,
      {
        onDelete: "restrict",
        onUpdate: "cascade",
      }
    ),
    createdAt: createdAtColumn(),
  },
  (table) => [
    uniqueIndex("buckets_name_unique").on(table.name),
    index("buckets_default_storage_id_idx").on(table.defaultStorageId),
  ]
);

export const objects = pgTable(
  "objects",
  {
    id: idColumn(),
    bucketId: uuidColumn("bucket_id").references(() => buckets.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
    objectKey: text("object_key").notNull(),
    originalFilename: text("original_filename").notNull(),
    mimeType: text("mime_type").notNull(),
    fileSize: bigint("file_size", { mode: "bigint" }).notNull(),
    encryptedSize: bigint("encrypted_size", { mode: "bigint" }).notNull(),
    checksum: text("checksum").notNull(),
    etag: text("etag").notNull(),
    encryptionKeyId: uuidColumn("encryption_key_id").references(
      () => encryptionKeys.id,
      {
        onDelete: "restrict",
        onUpdate: "cascade",
      }
    ),
    uploadedBy: uuid("uploaded_by").references(() => users.id, {
      onDelete: "restrict",
      onUpdate: "cascade",
    }),
    createdAt: createdAtColumn(),
  },
  (table) => [
    unique("objects_bucket_object_key_unique").on(table.bucketId, table.objectKey),
    index("objects_bucket_id_idx").on(table.bucketId),
    index("objects_encryption_key_id_idx").on(table.encryptionKeyId),
    index("objects_uploaded_by_idx").on(table.uploadedBy),
  ]
);

export const objectParts = pgTable(
  "object_parts",
  {
    id: idColumn(),
    objectId: uuidColumn("object_id").references(() => objects.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
    partNumber: integer("part_number").notNull(),
    telegramBotId: uuidColumn("telegram_bot_id").references(() => telegramBots.id, {
      onDelete: "restrict",
      onUpdate: "cascade",
    }),
    telegramStorageId: uuidColumn("telegram_storage_id").references(
      () => telegramStorages.id,
      {
        onDelete: "restrict",
        onUpdate: "cascade",
      }
    ),
    telegramMessageId: bigint("telegram_message_id", { mode: "bigint" }).notNull(),
    telegramFileId: text("telegram_file_id").notNull(),
    partSize: bigint("part_size", { mode: "bigint" }).notNull(),
    createdAt: createdAtColumn(),
  },
  (table) => [
    unique("object_parts_object_part_number_unique").on(table.objectId, table.partNumber),
    index("object_parts_object_id_idx").on(table.objectId),
    index("object_parts_telegram_bot_id_idx").on(table.telegramBotId),
    index("object_parts_telegram_storage_id_idx").on(table.telegramStorageId),
  ]
);
